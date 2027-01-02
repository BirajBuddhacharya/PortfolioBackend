# AGENT.md

Guidance for AI coding agents working in `PortfolioBackend`.

## Pre-Commit Verification

Before committing or opening a PR, run:

```bash
npx eslint <changed-files>
npm test
npm run build
```

Use `npm run lint:check` for a read-only full-repo ESLint run (`npm run lint` includes `--fix` and hits pre-existing errors in untouched files).

## MCP Blog & Content Conventions

- **Private share links:** Blog status `PRIVATE_SHARED` hides a post from public listings and generates a `shareToken`. The frontend serves it at `<FRONTEND_URL>/share/<shareToken>` (live: `https://www.birajbuddhacharya.com.np/share/<shareToken>`). Never return `shareToken` or `shareUrl` from public endpoints; MCP blog tools (`blogs_create`, `blogs_update`, `blogs_get`, `blogs_list`) attach `shareUrl` from `app.frontendUrl`.
- **Built-in markdown components (frontend `Prose`):** When authoring blog or project content via MCP, prefer these components where helpful even if unspecified:
  - ```` ```metrics ```` / ```` ```stats ````: KPI card strip (`Value | Label` per line).
  - ```` ```mermaid ````: Interactive dark-themed diagrams (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`, `erDiagram`, `xychart-beta` — keep x-axis category labels concise, `pie`, `quadrantChart`, `gantt`, `mindmap`, `gitGraph`).
  - ```` ```katex ```` / ```` ```math ```` display blocks, plus inline `$...$` and `$$...$$`.
  - GFM tables, blockquotes, headings (auto-TOC slugs), zoomable images, and syntax-highlighted code blocks.
