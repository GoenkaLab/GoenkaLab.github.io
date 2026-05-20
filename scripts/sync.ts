// Build-time Notion sync for static content.

import { Client, LogLevel } from "@notionhq/client";
import { config } from "dotenv";
import * as fs from "fs/promises";
import * as path from "path";
import { fileURLToPath } from "url";

import { SCHEMAS, type SchemaKey } from "../lib/schema";
import type { ContentGraph } from "../lib/parse";
import { createSyncRunner, syncFailureSummary } from "./utils";

config({ path: ".env.local" });
config();

const notion = new Client({
  auth: process.env.NOTION_TOKEN,
  logLevel: LogLevel.ERROR,
});

const PUBLIC_DIR = path.join(process.cwd(), "public");
const NOTION_DIR = path.join(process.cwd(), "content", "notion");

const verboseSync = process.argv.includes("--verbose") || process.env.NOTION_SYNC_LOG === "verbose";
const requireNotion = process.env.GITHUB_ACTIONS === "true" || process.env.NOTION_SYNC_REQUIRE_ALL === "true";
const runner = createSyncRunner({
  notion,
  notionToken: process.env.NOTION_TOKEN,
  notionDir: NOTION_DIR,
  publicDir: PUBLIC_DIR,
  verbose: verboseSync,
  requireNotion,
});

async function main() {
  if (!process.env.NOTION_TOKEN) {
    console.log("Notion token is not configured; skipping sync.");
    if (requireNotion) process.exitCode = 1;
    return;
  }

  await fs.mkdir(NOTION_DIR, { recursive: true, mode: 0o755 });

  try {
    const graph: ContentGraph = {};

    for (const key of Object.keys(SCHEMAS) as SchemaKey[]) {
      const records = await runner.syncSource(key, graph);
      runner.storeSyncedRecords(graph, key, records);
    }

    runner.logSummary();
    console.log("\nSync complete. Files written to content/notion/.");
  } catch (err: unknown) {
    console.log(`\n${syncFailureSummary(err)}`);
    if (verboseSync) console.log(err instanceof Error ? err.stack ?? err.message : String(err));
    console.log("Existing content/seed/ files will be used for the build.");
    process.exitCode = 1;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
