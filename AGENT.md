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
