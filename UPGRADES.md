# APEX HQ — Transferable Upgrades Ledger

Tracks **transferable** UI, UX, performance, accessibility, and design-system upgrades built in **APEX MOVEMENT / HQ** (`HQ-###`) so sister Apex repos (`apexskillrun`, `apexspeedrun`, `apexparkourworld`) can inspect, port, and improve upon them.

Keep entries concise (4–6 lines). Do **not** log HQ-only marketing copy or cohort date updates here.

---

## Shipped Here (Available for Sister Apps)

### [HQ-006] 2026-11-29 — CI Node 22 + Node 24 Actions Upgrade, Lockfile Sync & Prerender Asset Strip
* **Files:** `.github/workflows/deploy.yml`, `package-lock.json`, `scripts/prerender.ts`, `src/lib/__tests__/hq-core.test.ts`
* **Change:** Synced `package-lock.json` after bun-managed dependency edits so `npm ci` passes, bumped CI `node-version` to `22` (required by `vitest@5` / `vite@8`), upgraded GitHub Actions to Node 24 majors (`checkout@v7`, `setup-node@v7`, `configure-pages@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`), and added `dist/assets/aistudio` cleanup in `scripts/prerender.ts`.
* **Applies To:** `apexskillrun`, `apexspeedrun`, `apexparkourworld` (any sister repo upgrading to Vite 8 / Vitest 5 or hitting GitHub Actions Node 20 deprecation warnings)

### [HQ-005] 2026-11-28 — Public Asset Leak Prevention, Auto `sitemap.xml`/`robots.txt` & Accessibility Hardening
* **Files:** `.gitignore`, `scripts/prerender.ts`, `src/hooks/useModalBehavior.ts`, `src/layouts/RootLayout.tsx`, `src/contexts/AppContext.tsx`, `src/lib/__tests__/hq-core.test.ts`
* **Change:** Blocked `public/assets/aistudio/` deploy leaks via `.gitignore` + Vitest guard, emitted `sitemap.xml`/`robots.txt` + exact `og:image` dimensions/alt in prerender, added `Tab`/`Shift+Tab` modal focus trap, skip-to-content link, `scroll-padding-top`, and cross-tab `storage` theme sync.
* **Applies To:** `apexskillrun`, `apexspeedrun` (also clean 21 MB `public/assets/aistudio/`), `apexparkourworld` (also clean 2.7 MB `public/assets/aistudio/`)

### [HQ-004] 2026-11-28 — Low-Lift Static Route Prerendering, Shared SEO Manifest & CI Quality Gate
* **Files:** `scripts/prerender.ts`, `src/lib/apex-utils.ts`, `src/components/SEO.tsx`, `src/lib/__tests__/hq-core.test.ts`, `.github/workflows/deploy.yml`
* **Change:** Replaced shell `cp` route duplication with a shared `ROUTES_SEO` manifest + build-time static prerenderer (injecting canonicals, `name="twitter:*"`, OG, JSON-LD, `404.html`, `.nojekyll`) and gated GitHub Pages deploys with `npm run lint` + `vitest run`.
* **Applies To:** `apexskillrun`, `apexspeedrun`, `apexparkourworld` (reference pattern for CI lint/test gates and standard `name="twitter:*"` tags)

### [HQ-003] 2026-11-28 — Symmetric 4-App Apex Ecosystem Switcher & Theme Handoff Contract (v2)
* **Files:** `APEX_ECOSYSTEM.md`, `src/components/Navigation.tsx`, `src/components/Footer.tsx`, `src/lib/apex-utils.ts`, `index.html`
* **Change:** Upgraded the header Apex Network switcher to include all 4 apps symmetrically (`HQ`, `APW`, `Speed Run`, `Skill Run`) with keyboard navigation (`ArrowUp`/`ArrowDown`/`Home`/`End`/`Escape`), tri-app accent bars, and `?theme=dark|light` URL handoff + pre-paint strip/sync.
* **Applies To:** `apexskillrun` (add HQ to switcher), `apexparkourworld` (add HQ to switcher), `apexspeedrun` (port full 4-app switcher + `?theme=` handoff)

### [HQ-002] 2026-11-28 — Shared Ecosystem Constitution Anchor & Sync Ledger
* **Files:** `APEX_ECOSYSTEM.md`, `AGENTS.md`, `UPGRADES.md`
* **Change:** Hosted canonical `APEX_ECOSYSTEM.md` plus per-repo `UPGRADES.md` ledger and SHA-pinned raw GitHub fetch rules.
* **Applies To:** `apexskillrun`, `apexspeedrun`, `apexparkourworld`

### [HQ-001] 2026-11-28 — Single-Source CSS Typography Variables & Static Config Discipline
* **Files:** `src/index.css`, `src/data/index.tsx`, `src/hooks/useScroll.ts`
* **Change:** Enforced zero hardcoded component font families via `--font-display`/`--font-sans`/`--font-mono` CSS variables and centralized dynamic promo/banner state in `CONFIG`.
* **Applies To:** `apexskillrun`, `apexspeedrun`, `apexparkourworld`

---

## Synced / Skipped From Sister Apps

Track foreign IDs (`SKILL-###`, `SPEED-###`, `APW-###`) here once ported (`[x]`) or intentionally skipped (`[N/A]`).

- [x] `SKILL-001` (2026-11-28) — Ported Tailwind v4 `@custom-variant dark`, pre-paint `index.html` theme sync, `Space Grotesk`/`JetBrains Mono` typography tokens, and `>=44px` touch targets
- [x] `SKILL-002` (2026-11-28) — Ported build-time `scripts/prerender.ts` and `vitest` core test suite (`HQ-004`)
- [N/A] `SKILL-003` (2026-11-28) — Heavy league leaderboard tab transitions not used on static HQ site
- [x] `SKILL-004` (2026-11-28) — Cross-app sync protocol installed
- [N/A] `SKILL-005` (2026-11-28) — League PWA/offline shell not needed on HQ site; cherry-picked `useModalBehavior.ts` LIFO scroll-lock/Escape hook into `Navigation` & `ModalShell`
- [N/A] `SPEED-001` (2026-11-28) — Video annotator utils only apply to league run verification apps
- [x] `SPEED-002` (2026-11-28) — Cross-app sync protocol equivalent (`HQ-002`)
- [N/A] `APW-001` (2026-11-28) — Express `/api/snapshot` ETag + `localforage` live sheet hydration violates HQ Low-Lift static architecture
- [N/A] `APW-002` (2026-11-28) — Virtualized `@tanstack/react-virtual` leaderboard not used on HQ site
- [x] `APW-003` (2026-11-28) — Adapted static per-route OpenGraph/canonical/JSON-LD prerendering (`scripts/prerender.ts`) + `ErrorBoundary` + `APWHeader` 4-app switcher (`HQ-003`, `HQ-004`)
- [x] `APW-004` (2026-11-28) — Cross-app sync protocol equivalent (`HQ-002`)