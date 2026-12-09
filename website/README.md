# Monitoring & Observability — docs site

A Next.js site that renders the markdown notes in the parent folder. The notes are read at build time (`src/lib/content.ts`), so every page is static.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npx vitest run     # content checks against the real notes
```

- Notes come from `..` (override with `CONTENT_DIR`). Top-level folders named like `01_Intro` become categories; loose notes and other folders go in "Introduction".
- Images and `.html` visualizations from the notes are served at `/content/<repo path>`.
- Shortcuts: `Ctrl/⌘ K` or `/` search, `Shift+/` or `Ctrl/⌘ B` toggle the sidebar.

## Deploy

- **Vercel:** set Root Directory to `website`, and `NEXT_PUBLIC_APP_URL` to the site URL.
- **Docker:** `docker compose up --build` from this folder (the build context is the repo root).
