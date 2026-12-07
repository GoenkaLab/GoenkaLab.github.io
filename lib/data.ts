// Static data reader for App Router pages.

import * as fs from "fs";
import * as path from "path";

import { createContentContext, hydrateContentRecord, sortContentRecords, type ContentGraph } from "./parse";
import {
  CONTENT_FILES,
  SCHEMAS,
  type ContentRecord,
  type Course,
  type Direction,
  type News,
  type Person,
  type Publication,
  type PublicationsByYear,
  type Research,
  type SchemaKey,
  type Website,
  type WebsiteSectionName,
} from "./schema";

function readContentFile<T>(filename: string): T {
  const notionFile = path.join(process.cwd(), "content", "notion", filename);
  const seedFile = path.join(process.cwd(), "content", "seed", filename);
  const file = fs.existsSync(notionFile) ? notionFile : seedFile;
  return JSON.parse(fs.readFileSync(file, "utf-8")) as T;
}

function loadContent<T>(key: SchemaKey): T[] {
  return readContentFile<T[]>(CONTENT_FILES[key]);
}

function getContent<T>(key: SchemaKey, graph: ContentGraph = {}): T[] {
  const schema = SCHEMAS[key];
  const context = createContentContext(graph);
  const records = loadContent<ContentRecord>(key).map((record) => hydrateContentRecord(schema, record, context)) as T[];
  return sortContentRecords(schema, records as unknown as ContentRecord[]) as T[];
}

function compareOptionalYear(a: number | undefined, b: number | undefined): number {
  return (a ?? Number.POSITIVE_INFINITY) - (b ?? Number.POSITIVE_INFINITY);
}

function comparePeople(a: Person, b: Person): number {
  const startYearComparison = compareOptionalYear(a.startYear, b.startYear);
  if (startYearComparison !== 0) return startYearComparison;

  const endYearComparison = compareOptionalYear(a.endYear, b.endYear);
  if (endYearComparison !== 0) return endYearComparison;

  const aParts = a.name.trim().split(/\s+/);
  const bParts = b.name.trim().split(/\s+/);
  const lastNameComparison = (aParts.at(-1) ?? "").localeCompare(bParts.at(-1) ?? "");
  if (lastNameComparison !== 0) return lastNameComparison;

  return a.name.localeCompare(b.name);
}

export function getPeople(): Person[] {
  return getContent<Person>("people").sort(comparePeople);
}

export function getWebsiteSections(): Website[] {
  return getContent<Website>("website");
}

export function getWebsiteSection(name: WebsiteSectionName): Website | null {
  return getWebsiteSections().find((section) => section.name === name) ?? null;
}

export function getPrincipalInvestigator(): Person | null {
  return getPeople().find((person) => person.position === "pi") ?? null;
}

export function getPublications(): Publication[] {
  return getContent<Publication>("publications", { people: getPeople() });
}

export function getPublicationsByYear(): PublicationsByYear[] {
  const publications = getPublications();
  const years = [...new Set(publications.map((publication) => publication.year))].sort((a, b) => b - a);
  return years.map((year) => ({ year, papers: publications.filter((publication) => publication.year === year) }));
}

export function getDirections(): Direction[] {
  return getContent<Direction>("directions");
}

export function getResearch(): Research[] {
  return getContent<Research>("research");
}

export function getNews(): News[] {
  return getContent<News>("news");
}

export function getCourses(): Course[] {
  return getContent<Course>("courses");
}
