# Tupelo
*PostgreSQL, learned by doing.* The name is a pun on *tuple* (a PostgreSQL row) and the tupelo tree; the logo is a B-tree. Not affiliated with the PostgreSQL project.

Interactive PostgreSQL learning platform (Next.js 15, TypeScript, Tailwind, PGlite, CodeMirror 6, Zustand + IndexedDB).

    npm install && npm run dev      # app
    npm test                        # runs every lesson experiment, challenge solution and mission check against real PGlite

Structure: `content/` (datasets, lessons, challenges, missions, insights, references, curriculum, audit) is separate from UI.
`lib/database/engine.ts` is the engine interface; `pglite-engine.ts` is the browser implementation.

## Content
29 lessons, 17 arena challenges, 10 missions, 14 visualizations, 40 insights, 14 references, 6 datasets.

## Known limits / TODO
- Browser engine: single connection, no replication/archiving/server config. Those topics use simulations (labelled) or catalog queries.
- Dataset state is in-memory (resets on reload); progress persists in IndexedDB.
- Concurrency visuals are simulations; only the EXPLAIN view runs live queries.
- Curriculum audit (`/audit`) lists real documentation chapters; many are partial or gaps (parallel query, auth/pg_hba, logical replication, PL/pgSQL hands-on, partitioning, GiST/BRIN, etc.).
- Not yet done: automated UI tests, mobile layout polish pass, light-theme visual QA, 100+ lesson scale.

## Theme zones
The UI uses three themes assigned by route (see `zoneOf` in `components/layout/Shell.tsx`, tokens in `app/globals.css`):
- **Tactical Command**: Home, Roadmap, Review. Amber accent, square corners, mono labels.
- **Problems (LeetCode-style)**: Missions and Arena lists and detail pages. Neutral greys, orange accent, problem table, split description/editor view.
- **Obsidian HUD (~30%)**: app shell plus Progress, Library, Audit, Settings. Emerald accent, soft radii.
- **Digital Sandbox (~30%)**: Lessons, Playground, Interactive Diagrams. Violet accent, rounded corners, dot-grid canvas.

## SEO and LLM discoverability
- **Set `NEXT_PUBLIC_SITE_URL`** (see `.env.example`) in production. It drives canonical URLs, the sitemap, robots, Open Graph and `llms.txt`. Without it, URLs point at localhost.
- Every content route (`/`, roadmap, lessons, missions, arena, library) is a server `page.tsx` with its own title, description, canonical URL, Open Graph/Twitter tags and JSON-LD (`LearningResource`, `BreadcrumbList`, plus `WebSite` and `SoftwareApplication` site-wide). The interactive UI lives in the sibling `view.tsx`.
- These pages render real, crawlable text on the server (`components/seo`), which the interactive app replaces after hydration, so crawlers and no-JS clients see the content, not a loading skeleton.
- Lessons are statically generated (`generateStaticParams`) with per-lesson share images. Per-user pages (Settings, Progress, Review) are `noindex` and disallowed in `robots.txt`.
- `/llms.txt` and `/llms-full.txt` are generated from the same content modules as the site, so they cannot drift. Challenge solutions are deliberately left out. AI crawlers are explicitly allowed in `app/robots.ts`; edit the list there to opt out.
- Security and caching headers are in `next.config.mjs`. A Content-Security-Policy is intentionally not set yet: the in-browser PostgreSQL (WASM) needs a carefully tested policy.
