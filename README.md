# GoenkaLab Website

Static Next.js website for GoenkaLab at Princeton University. The app exports to `out/` and can be hosted without a Node.js server.

## Requirements

- Node.js 24 LTS
- pnpm 10

## Commands

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

`pnpm sync` reads approved Notion content into `content/notion/`. The site falls back to `content/seed/` when synced content is unavailable. Both `content/notion/` and `public/notion-assets/` are excluded from git.

## Configuration

Create `.env.local` from `.env.example` and provide the Notion token and data source IDs:

```bash
NOTION_TOKEN=your_notion_integration_secret
NOTION_WEBSITE_DATA_SOURCE=your_data_source_id
NOTION_PEOPLE_DATA_SOURCE=your_data_source_id
NOTION_PUBLICATIONS_DATA_SOURCE=your_data_source_id
NOTION_RESEARCH_DATA_SOURCE=your_data_source_id
NOTION_NEWS_DATA_SOURCE=your_data_source_id
NOTION_COURSES_DATA_SOURCE=your_data_source_id
NOTION_DIRECTIONS_DATA_SOURCE=your_data_source_id
```

For GitHub Pages subpath hosting, set `NEXT_PUBLIC_BASE_PATH` as both a local environment value and a repository variable. Leave it empty for root-domain hosting.

## Deployment

[.github/workflows/deploy.yml](.github/workflows/deploy.yml) installs dependencies, syncs content, validates the project, builds the static export, and publishes `out/` to GitHub Pages. Store Notion values as repository secrets matching the environment variable names above.

Optional server deployment uses `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PATH`, and `SSH_PRIVATE_KEY`.

## Structure

```text
app/              routes
components/       UI components
content/seed/     fallback content
lib/              schema, parsing, and data access
scripts/          Notion sync
styles/           global CSS and MUI theme
tests/            validation tests
```

## Access Logging

Set `NEXT_PUBLIC_ACCESS_MONITOR_ENDPOINT` to enable page-access logging. See [examples/cpanel](examples/cpanel) for a PHP collector example.

## License

Copyright 2024-2026 GoenkaLab, Princeton University
