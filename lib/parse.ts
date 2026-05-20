import { compareIsoDateLiteralsDesc } from "./date";
import type {
  Author,
  ContentRecord,
  DataSourceSchema,
  Person,
  SchemaBindingResolver,
  SchemaDefaultSource,
} from "./schema";

type PersonLink = Pick<Person, "id" | "name" | "aliases">;
type AuthorInput = {
  name: string;
  isLabMember?: boolean;
  personId?: string;
};

export type ContentGraph = {
  people?: readonly PersonLink[];
};

export type ContentContext = {
  graph: ContentGraph;
  currentYear: number;
  todayIso: string;
};

const defaultValueResolvers: Record<SchemaDefaultSource, (context: ContentContext) => unknown> = {
  currentYear: (context) => context.currentYear,
  todayIso: (context) => context.todayIso,
};

function normalizeLookupKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ");
}

function splitPersonAliases(aliases: string | undefined): string[] {
  return (
    aliases
      ?.split(/[;,]/)
      .map((alias) => alias.trim())
      .filter(Boolean) ?? []
  );
}

function createPeopleLookup(people: readonly PersonLink[]): Map<string, PersonLink> {
  const peopleByLookupKey = new Map<string, PersonLink>();

  for (const person of people) {
    const nameKey = normalizeLookupKey(person.name);
    if (nameKey) peopleByLookupKey.set(nameKey, person);
  }

  for (const person of people) {
    for (const alias of splitPersonAliases(person.aliases)) {
      const aliasKey = normalizeLookupKey(alias);
      if (aliasKey && !peopleByLookupKey.has(aliasKey)) peopleByLookupKey.set(aliasKey, person);
    }
  }

  return peopleByLookupKey;
}

function toAuthorInputs(rawAuthors: string | readonly (string | AuthorInput)[] | undefined): AuthorInput[] {
  if (!rawAuthors) return [];
  if (typeof rawAuthors !== "string") {
    return rawAuthors.flatMap((author) => {
      const base = typeof author === "string" ? { name: author } : author;
      return base.name.trim() ? [{ ...base, name: base.name.trim() }] : [];
    });
  }

  return rawAuthors
    .split(/,\s*/)
    .map((name) => name.trim())
    .filter(Boolean)
    .map((name) => ({ name }));
}

export function createContentContext(graph: ContentGraph = {}, now = new Date()): ContentContext {
  return {
    graph,
    currentYear: now.getFullYear(),
    todayIso: now.toISOString().split("T")[0],
  };
}

export function bindAuthors(
  rawAuthors: string | readonly (string | AuthorInput)[] | undefined,
  people: readonly PersonLink[] = [],
): Author[] {
  const peopleByName = createPeopleLookup(people);

  return toAuthorInputs(rawAuthors).flatMap((author) => {
    const name = author.name.trim();
    if (!name) return [];

    const person = peopleByName.get(normalizeLookupKey(name));
    return [
      {
        name,
        isLabMember: person ? true : Boolean(author.isLabMember),
        personId: person?.id ?? author.personId,
      },
    ];
  });
}

function applyDefaults(record: ContentRecord, schema: DataSourceSchema, context: ContentContext): ContentRecord {
  const defaults = schema.parse?.defaults;
  if (!defaults?.length) return record;

  const next = { ...record };
  for (const { field, source } of defaults) {
    if (next[field] === undefined || next[field] === null || next[field] === "") {
      next[field] = defaultValueResolvers[source](context);
    }
  }
  return next;
}

function applyBindings(record: ContentRecord, schema: DataSourceSchema, context: ContentContext): ContentRecord {
  const bindings = schema.parse?.bindings;
  if (!bindings?.length) return record;

  const next = { ...record };
  const resolvers: Record<SchemaBindingResolver, (value: unknown, context: ContentContext) => unknown> = {
    peopleAuthors: (value, currentContext) =>
      bindAuthors(value as string | readonly AuthorInput[] | undefined, currentContext.graph.people ?? []),
  };

  for (const { field, resolver } of bindings) {
    next[field] = resolvers[resolver](next[field], context);
  }

  return next;
}

function applyMarkdownFallback(record: ContentRecord, schema: DataSourceSchema, bodyMarkdown: string): ContentRecord {
  const markdownFallback = schema.parse?.markdownFallback;
  if (!markdownFallback) return record;

  const currentValue = record[markdownFallback.field];
  const hasValue =
    typeof currentValue === "string"
      ? currentValue.trim().length > 0
      : currentValue !== undefined && currentValue !== null;
  if (hasValue) return record;

  const fallbackValue = bodyMarkdown || markdownFallback.fallback;
  if (fallbackValue === undefined) return record;

  return {
    ...record,
    [markdownFallback.field]: fallbackValue,
  };
}

function applyPageMarkdownField(record: ContentRecord, schema: DataSourceSchema, bodyMarkdown: string): ContentRecord {
  const field = schema.parse?.pageMarkdownField;
  const markdown = bodyMarkdown.trim();
  if (!field || !markdown) return record;

  const currentValue = record[field];
  const hasValue =
    typeof currentValue === "string"
      ? currentValue.trim().length > 0
      : currentValue !== undefined && currentValue !== null;
  if (hasValue) return record;

  return {
    ...record,
    [field]: markdown,
  };
}

export function hydrateContentRecord(
  schema: DataSourceSchema,
  record: ContentRecord,
  context: ContentContext,
  bodyMarkdown = "",
): ContentRecord {
  const withDefaults = applyDefaults(record, schema, context);
  const withBindings = applyBindings(withDefaults, schema, context);
  const withPageMarkdown = applyPageMarkdownField(withBindings, schema, bodyMarkdown);
  return applyMarkdownFallback(withPageMarkdown, schema, bodyMarkdown);
}

export function sortContentRecords<T extends ContentRecord>(schema: DataSourceSchema, records: readonly T[]): T[] {
  const sort = schema.parse?.sort;
  if (!sort) return [...records];

  const comparator = (left: T, right: T): number => {
    switch (sort.kind) {
      case "isoDate": {
        const leftValue = String(left[sort.field] ?? "");
        const rightValue = String(right[sort.field] ?? "");
        const result = compareIsoDateLiteralsDesc(leftValue, rightValue);
        return sort.order === "desc" ? result : -result;
      }
      case "number": {
        const leftValue = left[sort.field];
        const rightValue = right[sort.field];
        const leftNumber = typeof leftValue === "number" ? leftValue : undefined;
        const rightNumber = typeof rightValue === "number" ? rightValue : undefined;

        if (leftNumber === undefined && rightNumber === undefined) return 0;
        if (leftNumber === undefined) return 1;
        if (rightNumber === undefined) return -1;
        const result = leftNumber - rightNumber;
        return sort.order === "asc" ? result : -result;
      }
    }
  };

  return [...records].sort(comparator);
}
