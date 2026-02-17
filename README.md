# Infographic Factory

Minimal bootstrap for generating infographics using Puppeteer, Handlebars, and templates.

Setup

```bash
cd infographic-factory
npm install
```

Quick checks

Useful commands

- `npx tsx scripts/list-styles.ts` — list installed style packs
- `npx tsx scripts/list-templates.ts` — list templates
- `npx tsx scripts/style-intake.ts` — interactive intake to create `run/style_profile.json`
- `npx tsx scripts/render.ts` — render current `run/style_profile.json`
- `npx tsx scripts/dev-server.ts` — start preview server with watch + live reload
- `npx tsx scripts/batch-render.ts` — batch render all brands/products (concurrency via `CONCURRENCY` env var)

```bash
# Type-check (no emit)
npx tsc --noEmit

# Run a TypeScript script with tsx (dev)
npx tsx scripts/index.ts
```

Structure

- `scripts/` — CLI and generation scripts
- `templates/` — Handlebars templates
- `styles/` — CSS or style assets
- `brands/` — brand assets and configs
- `output/` — generated infographics
- `run/`, `references/` — helper files and references

Next steps

- Add a `src/` or `scripts/index.ts` entrypoint
- Add convenient `package.json` scripts for build/run

Packaging & tests

- Unit tests: `npm run test:unit` (requires installing `vitest` as a dev dependency).
- Full test (unit + smoke): `npm test`.
- Packaging: see `docs/PACKAGING.md` for Docker and npm publish notes.

Plugins

- Place Handlebars helpers in the `plugins/` folder; see `docs/PLUGIN_SPEC.md` for details.

