/* eslint-disable @typescript-eslint/no-explicit-any */

import type {Client} from '@notionhq/client';
import * as fs from 'fs/promises';
import * as http from 'http';
import * as https from 'https';
import * as path from 'path';
import sharp from 'sharp';

import {type ContentGraph, createContentContext, hydrateContentRecord, sortContentRecords} from '../lib/parse';
import {type ContentRecord, type DataSourceSchema, type FieldDescriptor, type SchemaKey, SCHEMAS,} from '../lib/schema';

const RESERVED_URLS = new Set(['#', '/*/*', '/*/*/']);
const NOTION_ASSET_PUBLIC_PATH = '/notion-assets';
const TYPE_MATCHES: Record<FieldDescriptor['type'], readonly string[]> = {
  text: ['title', 'rich_text'],
  select: ['select'],
  multi_select: ['multi_select'],
  number: ['number'],
  checkbox: ['checkbox'],
  date: ['date'],
  url: ['url'],
  email: ['email'],
};
const NOTION_RATE_LIMIT_DELAY_MS = 334;

export type SchemaSanityIssue = {
  field: string; aliases: readonly string[]; message: string;
};

type NotionClient = Pick<Client, 'dataSources'|'pages'>;

type SyncRunnerConfig = {
  notion: NotionClient; notionDir: string; publicDir: string;
  notionToken?: string; verbose: boolean; requireNotion: boolean;
};

export type SyncRunner = {
  syncSource(key: SchemaKey, graph: ContentGraph): Promise<ContentRecord[]>;
  storeSyncedRecords(
      graph: ContentGraph, key: SchemaKey, records: ContentRecord[]): void;
  logSummary(): void;
};

export function getRichText(richText: {plain_text?: string}[]|null|
                            undefined): string {
  return richText?.map((t) => t.plain_text ?? '').join('') ?? '';
}

function wrapCode(text: string): string {
  const fence = text.includes('`') ? '``' : '`';
  return `${fence}${text}${fence}`;
}

function escapeMarkdownText(text: string): string {
  return text.replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\\/g, '\\\\')
      .replace(/([*_\[\]()`])/g, '\\$1');
}

function escapeMarkdownLinkUrl(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/[()]/g, '\\$&');
}

type NotionTextSegment = {
  plain_text?: string;
  href?: string | null;
  annotations?: {
    bold?: boolean;
    italic?: boolean;
    strikethrough?: boolean;
    code?: boolean;
    underline?: boolean;
  };
};

function richTextSegments(prop: any): NotionTextSegment[] {
  if (!prop) return [];
  if (prop.type === 'title' || prop.title) return prop.title ?? [];
  if (prop.type === 'rich_text' || prop.rich_text) return prop.rich_text ?? [];
  return [];
}

function formatRichTextSegment(segment: NotionTextSegment): string {
  const original = segment.plain_text ?? '';
  if (!original) return '';

  const leadingWhitespace = original.match(/^\s+/)?.[0] ?? '';
  const trailingWhitespace = original.match(/\s+$/)?.[0] ?? '';
  const contentText = original.trim();

  if (!contentText) return original;

  const annotations = segment.annotations ?? {};
  let content = annotations.code ? wrapCode(contentText) :
                                   escapeMarkdownText(contentText);

  if (annotations.bold) content = `**${content}**`;
  if (annotations.italic) content = `*${content}*`;
  if (annotations.strikethrough) content = `~~${content}~~`;
  if (segment.href)
    content = `[${content}](${escapeMarkdownLinkUrl(segment.href)})`;

  return `${leadingWhitespace}${content}${trailingWhitespace}`;
}

export function getMarkdownText(prop: any): string {
  const segments = richTextSegments(prop);
  if (segments.length > 0) return segments.map(formatRichTextSegment).join('');
  return getPlainText(prop);
}

export function normalizeMarkdownFormatting(markdown: string): string {
  let normalized = markdown.replace(/\u00a0/g, ' ');

  for (let index = 0; index < 3; index += 1) {
    const next =
        normalized
            .replace(/(\*\*\*|___|\*\*|__)([ \t]+)(\S[^\n]*?)\1/g, '$2$1$3$1')
            .replace(/(\*\*\*|___|\*\*|__)(\S[^\n]*?)([ \t]+)\1/g, '$1$2$1$3');
    if (next === normalized) break;
    normalized = next;
  }

  for (let index = 0; index < 3; index += 1) {
    const next =
        normalized
            .replace(
                /((?<!\*)\*(?!\*))([ \t]+)(\S[^\n]*?)((?<!\*)\*(?!\*))/g,
                '$2$1$3$4')
            .replace(
                /((?<!\*)\*(?!\*))(\S[^\n]*?)([ \t]+)((?<!\*)\*(?!\*))/g,
                '$1$2$4$3')
            .replace(
                /((?<!_)_(?!_))([ \t]+)(\S[^\n]*?)((?<!_)_(?!_))/g, '$2$1$3$4')
            .replace(
                /((?<!_)_(?!_))(\S[^\n]*?)([ \t]+)((?<!_)_(?!_))/g, '$1$2$4$3');
    if (next === normalized) break;
    normalized = next;
  }

  normalized =
      normalized
          .replace(
              /(\*\*\*|___|\*\*|__|(?<!\*)\*(?!\*)|(?<!_)_(?!_))([ \t]{2,})(?=\S)/g,
              '$1 ')
          .replace(
              /(?<=\S)([ \t]{2,})(\*\*\*|___|\*\*|__|(?<!\*)\*(?!\*)|(?<!_)_(?!_))/g,
              ' $2');

  return normalized;
}

function getRichTextHref(property: any): string {
  return property?.rich_text?.find((t: any) => t.href)?.href ?? '';
}

export function normalizePropertyName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function getSchemaProperty(
    properties: Record<string, any>, schema: DataSourceSchema,
    field: string): any {
  const aliases = schema.fields[field]?.aliases ?? [];
  const props =
      new Map(Object.entries(properties)
                  .map(([key, value]) => [normalizePropertyName(key), value]));
  return aliases.map((alias) => props.get(normalizePropertyName(alias)))
      .find(Boolean);
}

function multiSelectValues(prop: any): string[] {
  if (!prop) return [];
  // Relation columns hold linked page IDs; store them in the same dashless form as record IDs.
  if (Array.isArray(prop.relation)) {
    return prop.relation
        .map((link: any) => String(link?.id ?? '').replace(/-/g, ''))
        .filter(Boolean);
  }
  if (Array.isArray(prop.multi_select)) {
    return prop.multi_select.map((choice: any) => choice?.name?.trim())
        .filter(Boolean);
  }
  if (prop.type === 'multi_select') return [];
  return getPlainText(prop)
      .split(/[,;/|]/)
      .map((value) => value.trim())
      .filter(Boolean);
}

export function getPlainText(prop: any): string {
  if (!prop) return '';
  if (prop.type === 'title' || prop.title) return getRichText(prop.title);
  if (prop.type === 'rich_text' || prop.rich_text)
    return getRichText(prop.rich_text);
  if (prop.type === 'multi_select' || Array.isArray(prop.multi_select))
    return multiSelectValues(prop).join(', ');
  if (prop.type === 'select' || prop.select) return prop.select?.name ?? '';
  if (prop.type === 'checkbox' || typeof prop.checkbox === 'boolean')
    return String(prop.checkbox ?? '');
  if (prop.type === 'number' || typeof prop.number === 'number')
    return prop.number?.toString() ?? '';
  if (prop.type === 'date' || prop.date) return prop.date?.start ?? '';
  return prop.email ?? prop.url ?? prop.phone_number ?? '';
}

export function normalizeUrl(value: string|undefined|null): string|undefined {
  const trimmed = value?.trim();
  if (!trimmed || RESERVED_URLS.has(trimmed)) return undefined;
  try {
    const url = new URL(trimmed);
    return ['http:', 'https:'].includes(url.protocol) ? url.toString() :
                                                        undefined;
  } catch {
    return undefined;
  }
}

function normalizeDoiUrl(value: string|undefined|null): string|undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;

  const directUrl = normalizeUrl(trimmed);
  if (directUrl) return directUrl;

  const doi = trimmed.replace(/^doi:\s*/i, '')
                  .replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '')
                  .trim();

  if (!/^10\.\S+\/\S+$/.test(doi)) return undefined;
  return `https://doi.org/${doi}`;
}

export function getImageExtension(url: string): string {
  let ext = '';
  try {
    ext = path.extname(new URL(url).pathname).slice(1).toLowerCase();
  } catch {
    return 'jpg';
  }
  if (['jpg', 'jpeg', 'png', 'webp'].includes(ext))
    return ext === 'jpeg' ? 'jpg' : ext;
  return 'jpg';
}

export function fileFieldUrl(property: any): string|undefined {
  const file = property?.files?.[0];
  return normalizeUrl(file?.file?.url || file?.external?.url);
}

export function normalizeChoice<T extends string>(
    value: string|undefined, allowed: readonly T[], fallback: T): T {
  return allowed.find((item) => item === value?.trim().toLowerCase()) ??
      fallback;
}

export function normalizeChoices<T extends string>(
    values: readonly string[], allowed: readonly T[], fallback: T): T[] {
  const normalized =
      values
          .map(
              (value) =>
                  allowed.find((item) => item === value.trim().toLowerCase()))
          .filter(
              (value, index, array): value is T =>
                  Boolean(value) && array.indexOf(value) === index);
  return normalized.length ? normalized : [fallback];
}

function textField(
    props: Record<string, any>, schema: DataSourceSchema,
    field: string): string {
  return getPlainText(getSchemaProperty(props, schema, field));
}

function markdownTextField(
    props: Record<string, any>, schema: DataSourceSchema,
    field: string): string {
  return getMarkdownText(getSchemaProperty(props, schema, field));
}

function selectField(
    props: Record<string, any>, schema: DataSourceSchema,
    field: string): string {
  return textField(props, schema, field);
}

function multiSelectField(
    props: Record<string, any>, schema: DataSourceSchema,
    field: string): string[] {
  return multiSelectValues(getSchemaProperty(props, schema, field));
}

function numberField(
    props: Record<string, any>, schema: DataSourceSchema,
    field: string): number|undefined {
  const prop = getSchemaProperty(props, schema, field);
  const value = typeof prop?.number === 'number' ? prop.number :
                                                   Number(getPlainText(prop));
  return Number.isFinite(value) && value !== 0 ? value : undefined;
}

function checkboxField(
    props: Record<string, any>, schema: DataSourceSchema,
    field: string): boolean {
  const prop = getSchemaProperty(props, schema, field);
  const value = getPlainText(prop).trim().toLowerCase();
  return prop?.checkbox === true || value === 'true' || value === 'yes' ||
      value === '1';
}

function dateField(
    props: Record<string, any>, schema: DataSourceSchema,
    field: string): string|undefined {
  return textField(props, schema, field) || undefined;
}

function emailField(
    props: Record<string, any>, schema: DataSourceSchema,
    field: string): string|undefined {
  return textField(props, schema, field).trim() || undefined;
}

function urlField(
    props: Record<string, any>, schema: DataSourceSchema,
    field: string): string|undefined {
  const prop = getSchemaProperty(props, schema, field);
  const text = getPlainText(prop);
  const href = getRichTextHref(prop);

  if (field === 'doi') {
    return normalizeDoiUrl(text) ?? normalizeDoiUrl(href);
  }

  return normalizeUrl(text) ?? normalizeUrl(href);
}

function propertyType(prop: any): string {
  if (prop?.type) return prop.type;
  if (Array.isArray(prop?.files)) return 'files';
  if (Array.isArray(prop?.multi_select)) return 'multi_select';
  if (Array.isArray(prop?.relation)) return 'relation';
  if (prop?.select) return 'select';
  if (prop?.title) return 'title';
  if (prop?.rich_text) return 'rich_text';
  if (prop?.date) return 'date';
  if (typeof prop?.checkbox === 'boolean') return 'checkbox';
  if (typeof prop?.number === 'number') return 'number';
  if (typeof prop?.url === 'string') return 'url';
  if (typeof prop?.email === 'string') return 'email';
  return 'unknown';
}

function sanityValueIssues(
    field: string, descriptor: FieldDescriptor, prop: any): string[] {
  const text = getPlainText(prop).trim();
  if (descriptor.type === 'url') {
    const url = getRichTextHref(prop).trim() || text;
    const normalized =
        field === 'doi' ? normalizeDoiUrl(url) : normalizeUrl(url);
    return url && !normalized ?
        [`has an invalid or reserved URL "${url}".`] :
        [];
  }
  if (descriptor.type === 'email' && text &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text))
    return [`has an invalid email address "${text}".`];
  if (descriptor.type === 'number' && text && !Number.isFinite(Number(text)))
    return [`has a non-numeric value "${text}".`];
  if (descriptor.type === 'date' && text && !/^\d{4}-\d{2}-\d{2}/.test(text))
    return [`has a non-ISO date value "${text}".`];
  if (descriptor.type === 'checkbox' && text &&
      !['true', 'false', 'yes', 'no', '1', '0'].includes(text.toLowerCase())) {
    return [`has a checkbox value "${text}" that cannot be parsed safely.`];
  }
  return [];
}

export function validatePropertiesAgainstSchema(
    properties: Record<string, any>,
    schema: DataSourceSchema,
    ): SchemaSanityIssue[] {
  return Object.entries(schema.fields).flatMap(([field, descriptor]) => {
    const prop = getSchemaProperty(properties, schema, field);
    const issue = (message: string): SchemaSanityIssue =>
        ({field, aliases: descriptor.aliases, message});
    if (!prop) {
      return descriptor.optional ? [] :
                                   [issue(`is missing. Expected column alias: ${
                                       descriptor.aliases.join(' / ')}.`)];
    }

    const expected = descriptor.acceptedTypes ?? TYPE_MATCHES[descriptor.type];
    const actual = propertyType(prop);
    const messages = expected.includes(actual) ?
        [] :
        [`expected Notion type ${expected.join(' or ')}, found ${actual}.`];

    const allowedValues = descriptor.allowedValues;
    if (allowedValues) {
      const values = descriptor.type === 'multi_select' ?
          multiSelectValues(prop) :
          [getPlainText(prop).trim()].filter(Boolean);
      if (!values.length && descriptor.fallback)
        messages.push(
            `is empty; sync will use fallback "${descriptor.fallback}".`);
      messages.push(
          ...values
              .filter(
                  (value) =>
                      !allowedValues.includes(value.trim().toLowerCase()))
              .map(
                  (value) => `has unsupported value "${
                      value}". Allowed values: ${allowedValues.join(', ')}.`),
      );
    }

    messages.push(...sanityValueIssues(field, descriptor, prop));
    return messages.map(issue);
  });
}

export type FieldExtractor = {
  text(field: string): string; markdown(field: string): string;
  select(field: string): string;
  selectChoice<T extends string>(
      field: string, allowed: readonly T[], fallback: T): T;
  multiSelect(field: string): string[];
  multiSelectChoices<T extends string>(
      field: string, allowed: readonly T[], fallback: T): T[];
  number(field: string): number | undefined;
  checkbox(field: string): boolean;
  date(field: string): string | undefined;
  email(field: string): string | undefined;
  url(field: string): string | undefined;
  raw(field: string): any;
};

export function makeFieldExtractor(
    props: Record<string, any>, schema: DataSourceSchema): FieldExtractor {
  return {
    text: (field) => textField(props, schema, field),
    markdown: (field) => markdownTextField(props, schema, field),
    select: (field) => selectField(props, schema, field),
    selectChoice: (field, allowed, fallback) =>
        normalizeChoice(selectField(props, schema, field), allowed, fallback),
    multiSelect: (field) => multiSelectField(props, schema, field),
    multiSelectChoices: (field, allowed, fallback) => normalizeChoices(
        multiSelectField(props, schema, field), allowed, fallback),
    number: (field) => numberField(props, schema, field),
    checkbox: (field) => checkboxField(props, schema, field),
    date: (field) => dateField(props, schema, field),
    email: (field) => emailField(props, schema, field),
    url: (field) => urlField(props, schema, field),
    raw: (field) => getSchemaProperty(props, schema, field),
  };
}

function pageLabel(page: any): string {
  const titleProp = Object.values(page.properties ?? {})
                        .find(
                            (prop: any) => prop?.type === 'title' ||
                                Array.isArray(prop?.title),
                        );
  const title = getPlainText(titleProp).trim();
  return title || page.id?.replace(/-/g, '').slice(0, 12) || 'unknown page';
}

function reportSchemaSanity(
    schema: DataSourceSchema, pages: any[], verbose: boolean): void {
  const warnings: Array<SchemaSanityIssue&{page: string}> = [];

  for (const page of pages) {
    warnings.push(
        ...validatePropertiesAgainstSchema(page.properties ?? {}, schema)
            .map((warning) => ({
                   ...warning,
                   page: pageLabel(page),
                 })),
    );
  }

  if (warnings.length === 0) {
    console.log(`Schema check passed for ${schema.outputFile}`);
    return;
  }

  const byField = new Map<string, number>();
  for (const warning of warnings) {
    byField.set(warning.field, (byField.get(warning.field) ?? 0) + 1);
  }

  console.log(`Schema check found ${warnings.length} issue(s) in ${
      schema.outputFile}.`);
  console.log(`   Fields: ${
          [...byField.entries()]
              .map(([field, count]) => `${field} (${count})`)
              .join(', ')}`);

  if (!verbose) {
    console.log(
        '   Details hidden. Verbose diagnostics: `pnpm sync -- --verbose` or NOTION_SYNC_LOG=verbose.',
    );
    return;
  }

  for (const warning of warnings.slice(0, 50)) {
    console.log(`   - ${warning.page} -> ${warning.field}: ${warning.message}`);
  }
  if (warnings.length > 50)
    console.log(`   ... ${warnings.length - 50} more issue(s) omitted`);
}

function isImageContentType(contentType: string|string[]|undefined): boolean {
  const value = Array.isArray(contentType) ? contentType[0] : contentType;
  return Boolean(
      value?.toLowerCase().split(';')[0].trim().startsWith('image/'));
}

function fileExtensionFromUrl(url: string): string {
  try {
    const ext = path.extname(new URL(url).pathname).slice(1).toLowerCase();
    return ext.replace(/[^a-z0-9]/g, '') || 'bin';
  } catch {
    return 'bin';
  }
}

function imageUrlFromProperty(prop: any): string|undefined {
  return fileFieldUrl(prop) ?? normalizeUrl(getPlainText(prop));
}

async function downloadRemoteAsset(
    url: string,
    destPath: string,
    options: {requireImage?: boolean; maxImageWidth?: number} = {},
    ): Promise<boolean> {
  try {
    await fs.mkdir(path.dirname(destPath), {recursive: true});
    return new Promise((resolve, reject) => {
      const get = (targetUrl: string) =>
          (targetUrl.startsWith('https') ? https : http)
              .get(
                  targetUrl,
                  (res) => {
                    const location = res.headers.location;
                    if (location &&
                        [301, 302, 307, 308].includes(res.statusCode ?? 0)) {
                      res.resume();
                      return get(new URL(location, targetUrl).toString());
                    }
                    if (res.statusCode !== 200) {
                      resolve(false);
                      return;
                    }
                    if (options.requireImage &&
                        !isImageContentType(res.headers['content-type'])) {
                      res.resume();
                      resolve(false);
                      return;
                    }
                    const chunks: Buffer[] = [];
                    res.on('data', (chunk) => chunks.push(chunk));
                    res.on('end', async () => {
                      try {
                        const downloaded = Buffer.concat(chunks);
                        const output =
                            options.requireImage && options.maxImageWidth ?
                            await resizeImageBuffer(
                                downloaded, options.maxImageWidth) :
                            downloaded;
                        await fs.writeFile(destPath, output);
                        resolve(true);
                      } catch (err) {
                        reject(err);
                      }
                    });
                    res.on('error', reject);
                  })
              .on('error', reject);
      get(url);
    });
  } catch {
    return false;
  }
}

async function resizeImageBuffer(
    buffer: Buffer, maxWidth: number): Promise<Buffer> {
  try {
    const image = sharp(buffer);
    const metadata = await image.metadata();
    if (!metadata.width || metadata.width <= maxWidth) return buffer;
    return await image.resize({width: maxWidth, withoutEnlargement: true})
        .toBuffer();
  } catch {
    return buffer;
  }
}

export function syncFailureSummary(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  if (/auth|unauthori[sz]ed|token|api key/i.test(message))
    return 'Notion authentication failed.';
  if (/missing|not found|data[_ -]?source|database|object_not_found/i.test(
          message)) {
    return 'Notion data source connection failed.';
  }
  if (/network|timeout|econn|enotfound|socket|fetch/i.test(message))
    return 'Notion connection failed.';
  return 'Notion sync failed.';
}

export function createSyncRunner(config: SyncRunnerConfig): SyncRunner {
  let downloadedImageCount = 0;
  let downloadedFileCount = 0;
  let notionApiQueue = Promise.resolve();

  function throttleNotionRequest<T>(request: () => Promise<T>): Promise<T> {
    const run = notionApiQueue.then(async () => {
      await new Promise(
          (resolve) => setTimeout(resolve, NOTION_RATE_LIMIT_DELAY_MS));
      return request();
    });
    notionApiQueue = run.then(
        () => undefined,
        () => undefined,
    );
    return run;
  }

  async function queryAllPages(dataSourceId: string): Promise<any[]> {
    const results: any[] = [];
    let cursor: string|undefined;
    do {
      const res = await config.notion.dataSources.query({
        data_source_id: dataSourceId,
        start_cursor: cursor,
        page_size: 100,
      });
      results.push(...res.results);
      cursor = res.has_more ? res.next_cursor! : undefined;
      if (cursor)
        await new Promise(
            (resolve) => setTimeout(resolve, NOTION_RATE_LIMIT_DELAY_MS));
    } while (cursor);
    return results;
  }

  async function retrieveMarkdown(pageId: string): Promise<
      {markdown: string; truncated?: boolean; unknown_block_ids?: string[];}> {
    const pagesApi = config.notion.pages as any;

    if (typeof pagesApi.retrieveMarkdown === 'function') {
      return await throttleNotionRequest(
          () => pagesApi.retrieveMarkdown({page_id: pageId}));
    }

    const response = await throttleNotionRequest(
        () => fetch(`https://api.notion.com/v1/pages/${pageId}/markdown`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${config.notionToken}`,
            'Notion-Version': '2026-03-11',
          },
        }),
    );

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Failed to retrieve markdown: ${response.status} ${
          response.statusText}\n${text}`);
    }

    return await response.json();
  }

  async function pageMarkdown(page: any): Promise<string> {
    try {
      const result = await retrieveMarkdown(page.id);
      if (result.truncated)
        console.log(`Page markdown for ${pageLabel(page)} was truncated.`);
      if (result.unknown_block_ids?.length) {
        console.log(
            `Page markdown for ${pageLabel(page)} skipped ${
                result.unknown_block_ids.length} unknown block(s).`,
        );
      }
      return sanitizePageMarkdown(result.markdown ?? '');
    } catch (err) {
      if (config.verbose) {
        const message = err instanceof Error ? err.message : String(err);
        console.log(`Could not retrieve page markdown for ${
            pageLabel(page)}: ${message}`);
      }
      return '';
    }
  }

  function sanitizePageMarkdown(markdown: string): string {
    return normalizeMarkdownFormatting(
        markdown.replace(/<br\s*\/?>/gi, '\n')
            .replace(/<empty-block\s*\/?>/gi, '<br/>')
            .replace(/<\/?(span|mark|u|sub|sup)\b[^>]*>/gi, '')
            .trim(),
    );
  }

  async function resolveImage(
      pageId: string,
      properties: Record<string, any>,
      schema: DataSourceSchema,
      field: string,
      schemaKey: string,
      ): Promise<string|undefined> {
    const prop = getSchemaProperty(properties, schema, field);
    const text = getPlainText(prop).trim();
    if (text.startsWith('/')) return text;

    const url = imageUrlFromProperty(prop);
    if (url) {
      const ext = getImageExtension(url);
      const dest = path.join(
          config.publicDir, NOTION_ASSET_PUBLIC_PATH.slice(1), schemaKey,
          `${pageId}.${ext}`);
      if (await downloadRemoteAsset(url, dest, {
            requireImage: true,
            maxImageWidth: schema.fields[field]?.assetMaxWidth
          })) {
        downloadedImageCount += 1;
        return `${NOTION_ASSET_PUBLIC_PATH}/${schemaKey}/${pageId}.${ext}`;
      }
    }

    return fileFieldUrl(prop) ?? normalizeUrl(text) ?? undefined;
  }

  async function resolveFile(
      pageId: string,
      properties: Record<string, any>,
      schema: DataSourceSchema,
      field: string,
      schemaKey: string,
      ): Promise<string|undefined> {
    const prop = getSchemaProperty(properties, schema, field);
    const directUrl = urlField(properties, schema, field);
    const notionFileUrl = fileFieldUrl(prop);
    if (!notionFileUrl) return directUrl;

    const ext = fileExtensionFromUrl(notionFileUrl);
    const filename = `${pageId}-${field}.${ext}`;
    const dest = path.join(
        config.publicDir, NOTION_ASSET_PUBLIC_PATH.slice(1), schemaKey,
        filename);
    if (await downloadRemoteAsset(notionFileUrl, dest)) {
      downloadedFileCount += 1;
      return `${NOTION_ASSET_PUBLIC_PATH}/${schemaKey}/${filename}`;
    }
    return directUrl;
  }

  async function autoMap(
      page: any, schema: DataSourceSchema,
      schemaKey: string): Promise<ContentRecord> {
    const x = makeFieldExtractor(page.properties, schema);
    const id = page.id.replace(/-/g, '');
    const result: ContentRecord = {id};

    for (const [field, descriptor] of Object.entries(schema.fields)) {
      if (descriptor.internal) continue;

      let value: unknown;

      if (descriptor.asset === 'image') {
        value =
            await resolveImage(id, page.properties, schema, field, schemaKey);
      } else if (descriptor.asset === 'file') {
        value =
            await resolveFile(id, page.properties, schema, field, schemaKey);
      } else {
        switch (descriptor.type) {
          case 'text':
            // Property text is built segment by segment with the spaces already outside the
            // emphasis markers, so it skips normalizeMarkdownFormatting: that pass is for page
            // bodies and can pair the closing * of one italic word with the opening * of the next.
            value = descriptor.markdown ?
                x.markdown(field).replace(/\u00a0/g, ' ') :
                descriptor.allowedValues && descriptor.fallback ?
                normalizeChoice(
                    x.text(field), descriptor.allowedValues as any,
                    descriptor.fallback as any) :
                x.text(field);
            break;
          case 'url':
            value = x.url(field);
            break;
          case 'email':
            value = x.email(field);
            break;
          case 'number':
            value = x.number(field);
            break;
          case 'checkbox':
            value = x.checkbox(field);
            break;
          case 'date':
            value = x.date(field);
            break;
          case 'select':
            value = descriptor.allowedValues && descriptor.fallback ?
                x.selectChoice(
                    field, descriptor.allowedValues as any,
                    descriptor.fallback as any) :
                x.select(field);
            break;
          case 'multi_select':
            value = descriptor.allowedValues && descriptor.fallback ?
                x.multiSelectChoices(
                    field, descriptor.allowedValues as any,
                    descriptor.fallback as any) :
                x.multiSelect(field);
            break;
        }

        if (descriptor.optional &&
            (value === '' || value === false ||
             (Array.isArray(value) && !value.length))) {
          value = undefined;
        }
      }

      result[field] = value;
    }

    return result;
  }

  function exclusionFieldValue(
      page: any, schema: DataSourceSchema, field: string): unknown {
    const descriptor = schema.fields[field];
    const x = makeFieldExtractor(page.properties ?? {}, schema);

    switch (descriptor?.type) {
      case 'text':
        return descriptor.markdown ? x.markdown(field) : x.text(field);
      case 'url':
        return x.url(field);
      case 'email':
        return x.email(field);
      case 'number':
        return x.number(field);
      case 'checkbox':
        return x.checkbox(field);
      case 'date':
        return x.date(field);
      case 'select':
        return x.select(field);
      case 'multi_select':
        return x.multiSelect(field);
      default:
        return undefined;
    }
  }

  function shouldExcludePage(page: any, schema: DataSourceSchema): boolean {
    return Boolean(
        schema.parse?.excludeWhen?.some(
            (rule) =>
                exclusionFieldValue(page, schema, rule.field) === rule.equals),
    );
  }

  async function writeEmptySource(schema: DataSourceSchema): Promise<void> {
    await fs.mkdir(config.notionDir, {recursive: true, mode: 0o755});
    await fs.writeFile(path.join(config.notionDir, schema.outputFile), '[]');
  }

  async function syncSource(
      key: SchemaKey, graph: ContentGraph): Promise<ContentRecord[]> {
    const schema = SCHEMAS[key] as DataSourceSchema;
    const dataSourceId = process.env[schema.envVar]?.trim();
    if (!dataSourceId) {
      if (config.requireNotion && !schema.optionalSource)
        throw new Error(`Missing ${schema.envVar}`);
      console.log(`${schema.outputFile} source is not configured; skipping.`);
      if (schema.optionalSource) await writeEmptySource(schema);
      return [];
    }

    console.log(`Syncing ${schema.outputFile}...`);
    let pages: any[];
    try {
      pages = await queryAllPages(dataSourceId);
    } catch (err: unknown) {
      if (!schema.optionalSource) throw err;
      // An optional source must not take the other sources down with it.
      console.log(`Could not read ${schema.outputFile}: ${
          syncFailureSummary(err)}. Continuing without it.`);
      await writeEmptySource(schema);
      return [];
    }
    const visiblePages =
        pages.filter((page) => !shouldExcludePage(page, schema));
    const skippedPages = pages.length - visiblePages.length;
    reportSchemaSanity(schema, visiblePages, config.verbose);
    if (skippedPages > 0)
      console.log(
          `Skipped ${skippedPages} hidden ${schema.outputFile} item(s).`);

    const context = createContentContext(graph);
    const items = await Promise.all(
        visiblePages.map(async (page) => {
          const record = await autoMap(page, schema, key);
          const bodyMarkdown =
              schema.parse?.needsPageMarkdown ? await pageMarkdown(page) : '';
          return hydrateContentRecord(schema, record, context, bodyMarkdown);
        }),
    );

    const sortedItems = sortContentRecords(schema, items);
    await fs.mkdir(config.notionDir, {recursive: true, mode: 0o755});
    await fs.writeFile(
        path.join(config.notionDir, schema.outputFile),
        JSON.stringify(sortedItems, null, 2));
    console.log(`Synced ${sortedItems.length} ${schema.outputFile}.`);
    return sortedItems;
  }

  function storeSyncedRecords(
      graph: ContentGraph, key: SchemaKey, records: ContentRecord[]): void {
    if (key === 'people')
      graph.people =
          records as Array<{id: string; name: string; aliases: string}>;
  }

  function logSummary(): void {
    if (downloadedImageCount)
      console.log(`Downloaded ${downloadedImageCount} image(s).`);
    if (downloadedFileCount)
      console.log(`Downloaded ${downloadedFileCount} file(s).`);
  }

  return {
    syncSource,
    storeSyncedRecords,
    logSummary,
  };
}
