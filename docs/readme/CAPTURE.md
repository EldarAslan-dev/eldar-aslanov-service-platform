# README visual assets

The animated GIF files are conceptual diagrams, not a recording of the live website. `mobile-preview.png` is cropped from an earlier actual mobile screenshot supplied by the owner. It is intentionally labeled as a previous version.

## Refresh with actual screenshots (optional)

Copy the package into the repository root, replacing only README.md and adding the documentation assets and optional capture script. Keep existing docs, source code and backend unchanged.

Run in the repository root (Windows / VS Code):

```powershell
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm run dev
```

In a second terminal:

```powershell
node scripts/capture-readme.mjs
```

Alternatively capture the public site without starting the local preview:

```powershell
node scripts/capture-readme.mjs https://eldaraslanov.pages.dev/
```

The script opens fresh browser contexts, captures desktop, available dark mode, service catalog, portfolio, order form and mobile screenshots, and updates only the screenshot block in README.md. It blocks non-read HTTP methods and does not fill or submit requests. It depends on current DOM IDs (`#theme`, `#services`, `#portfolio`, `#order`); if they have changed, adapt selectors. Inspect screenshots for sticky header overlap, responsive layout, pricing, private data and readability before committing. The script syntax was checked; actual browser execution could not be verified in the creation environment.

GIFs use local repository paths; no animation services are required. Static alternatives are `brand.png` and `architecture.png`. Badges in README use Shields.io. Mermaid diagrams are rendered by GitHub.

Do not commit .env, .dev.vars, secrets, real customer records, generated private screenshots, or notification exports. Keep the existing UI/UX and pricing reports in docs/; this package does not replace them.
