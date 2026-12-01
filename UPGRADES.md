# APEX HQ — Transferable Upgrades Ledger

Tracks **transferable** UI, UX, performance, accessibility, and design-system upgrades built in **APEX MOVEMENT / HQ** (`HQ-###`) so sister Apex repos (`apexskillrun`, `apexspeedrun`, `apexparkourworld`) can inspect, port, and improve upon them.

Keep entries concise (4–6 lines). Do **not** log HQ-only marketing copy or cohort date updates here.

---

## Shipped Here (Available for Sister Apps)

### [HQ-008] 2026-12-01 — Full Cross-App Audit Sync: Zero-Flash A/B Video Reel, `useSwipeSheet` Bottom Sheets, Mission Strip, Degradation Guard & `/coach` Conversion Overhaul
* **Files:** `APEX_ECOSYSTEM.md`, `index.html`, `package.json`, `package-lock.json`, `scripts/sync-ecosystem-stats.ts`, `assets/fonts/{SpaceGrotesk-Bold,JetBrainsMono-Bold,JetBrainsMono-SemiBold}.ttf`, `public/media/apex-hero-{1,2,3}.mp4`, `src/types.ts`, `src/lib/apex-utils.ts`, `src/lib/hq-og.ts`, `src/hooks/useSwipeSheet.ts`, `src/contexts/AppContext.tsx`, `src/components/SEO.tsx`, `src/components/ModalShell.tsx`, `src/components/Navigation.tsx`, `src/components/Footer.tsx`, `src/components/InquiriesList.tsx`, `src/data/index.tsx`, `src/data/coach.ts`, `src/App.tsx`, `src/pages/Home.tsx`, `src/pages/Coach.tsx`, `src/pages/NotFound.tsx`, `src/lib/__tests__/hq-core.test.ts`
* **Change:** Updated canonical `APEX_ECOSYSTEM.md` with Nov 30–Dec 1 standards; switched `index.html` to CSP-safe `<link rel="stylesheet">` Google Fonts and removed `react-helmet-async` in favor of zero-dependency in-place DOM head sync + canonical `/home` → `/` redirect + `noindex, nofollow` 404; hardened `scripts/sync-ecosystem-stats.ts` with `isDegradedMetricSet()` (>50% drop / `<=0` guard) and Skill Run fallback keys; re-encoded `apex-hero-2.mp4` (`1.49 MB` → `566 KB`, `+faststart`) and upgraded `HeroMediaReel` to a double-buffered A/B crossfade deck with auto-advance and `fetchPriority="high"` poster; ported `useSwipeSheet` mobile bottom-sheet dismissal + `?modal=` URL deep-linking + 1-tap link copy into `ModalShell`/`AppContext`/`Footer`; upgraded `EcosystemAppCard` to stretched full-card hit targets (`after:inset-0` + `relative z-10`), fixed Step `02` dual Speed/Skill links, added the 4-metric **Global Parkour Mission** strip (`100 / 1K / 1K / 10K`), fixed `CONFIG.cohort` dynamic `spotsLeft > 0` getters and `Navigation` modifier-click / `>= 44px` / contextual `/coach` `Apply Now` CTA; added collapsible 32-alumni wall, linked assistant coaches, live APW coach count, and mid-page CTA on `/coach`; bundled deterministic `Space Grotesk` + `JetBrains Mono` TTFs for Resvg OG cards; purged `bun.lock`, unused `apex-brick-logo-blur.webp`, and local `public/assets/aistudio/`.
* **Applies To:** `apexparkourworld`, `apexspeedrun`, `apexskillrun` (reference for updated `APEX_ECOSYSTEM.md`, `mergeEcosystemStats` degradation pattern, and `?modal=` shareable modal URLs)

### [HQ-007] 2026-11-29 — Full Ecosystem Parity, Deep-Link Hub Launchpads, Build-Time Pulse & 1200×630 Resvg OG Cards
* **Files:** `APEX_ECOSYSTEM.md`, `index.html`, `eslint.config.js`, `vite.config.ts`, `package.json`, `.github/workflows/deploy.yml`, `scripts/sync-ecosystem-stats.ts`, `scripts/prerender.ts`, `src/lib/hq-og.ts`, `src/lib/apex-utils.ts`, `src/main.tsx`, `src/index.css`, `src/data/index.tsx`, `src/data/ecosystem-stats.json`, `src/components/Navigation.tsx`, `src/components/Footer.tsx`, `src/components/SEO.tsx`, `src/components/InquiriesList.tsx`, `src/pages/Home.tsx`, `src/pages/Coach.tsx`, `src/pages/NotFound.tsx`, `src/lib/__tests__/hq-core.test.ts`, `public/media/apex-hero-{1,2,3}.{mp4,webp}`
* **Change:** Synced `APEX_ECOSYSTEM.md` and HQ copy to APW's Level-Up System terminology (`APW-009`), unified `--font-sans` to `Inter` with non-blocking Google Font preload, reclaimed solo `y=0` top header across routes (moving cohort strip in-flow on `/coach`), upgraded Home with self-hosted Apex footage reels (`.mp4` + `.webp` posters + original `assets.skool.com` GIF fallback, `IntersectionObserver`, `visibilitychange`, `prefers-reduced-motion`, and sequential session cycling), above-the-fold sister app routing, deep-link app launchpads (`/players`, `/map`, `/coaches`, `/courses`, `/challenges`, `/rankings`, `/hof`), 4-stage ecosystem pathway, inquiry routing modal, and build-time `snapshot-directory.json` stats sync (daily cron + offline fallback); added `/coach` → APW `/coaches` public ledger proof links, deterministic `1200×630` Resvg OG PNG cards (`og-home.png`, `og-coach.png`), `WebSite`/`ItemList`/`FAQPage` JSON-LD, `noindex` `NotFound`/`404.html`, WebP portrait optimization, strict ESLint v10 + `npm ci || npm install` CI gate, `vite:preloadError` + `resolve.dedupe`, and `pointerdown`/`ArrowDown`/reduced-motion switcher & scroll polish.
* **Applies To:** `apexparkourworld`, `apexspeedrun`, `apexskillrun` (reference for updated `APEX_ECOSYSTEM.md`, `pointerdown` outside-click parity in Speed/Skill Run headers, and build-time `ecosystem-stats` pattern)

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
- [x] `SKILL-006` (2026-11-29) — Ported Resvg `1200×630` OG PNG generation, strict `typecheck && lint && test` CI gate, and `vite:preloadError` recovery (`HQ-007`; annotator/Express server parts N/A)
- [x] `SKILL-007` (2026-11-29) — Ported solo `y=0` header across routes, non-blocking Google Fonts preload, and dedicated `NotFound` (`noindex`) route (`HQ-007`; live ticker N/A for static HQ)
- [x] `SKILL-008` (2026-11-29) — Compact `APEX APPS` switcher already active & polished (`HQ-007`; Mapbox `style.load` fix N/A)
- [N/A] `SKILL-009` (2026-11-29) — Wire snapshots, Mapbox tooltips, FFmpeg annotator, Rating Simulator, and HOF medals are league-specific (cherry-picked static build-time stats sync pattern in `HQ-007`)
- [x] `SKILL-010` (2026-11-29) — Adapted hero `.mp4` + `.webp` poster + remote GIF fallback guard for HQ's 3 authentic Apex training clips (`HQ-007`)
- [x] `SKILL-011` (2026-12-01) — Zero-motion native Pointer-Events sheet ergonomics and strict `eslint-plugin-react-hooks` already aligned (`HQ-007`, `HQ-008`; Mapbox/league simulator parts N/A)
- [x] `SKILL-012` (2026-12-01) — Ported CSP-safe `<link rel="stylesheet">` Google Fonts, `noindex, nofollow` 404, 4-metric Network Mission (`100 / 1K / 1K / 10K`), and removed stale `bun.lock` (`HQ-008`; league snapshot/worker/map parts N/A)
- [x] `SKILL-013` (2026-12-01) — Aligned Hero geographic readout (`countries · cities · spots`) (`HQ-008`; live ticker fold offset N/A)
- [N/A] `SKILL-014` (2026-12-01) — HQ uses solid/frosted bordered header rather than dark-hero transparent gradient border
- [x] `SKILL-015` (2026-12-01) — Ported double-buffered A/B hero video crossfade deck with `fetchPriority="high"` poster and `requestVideoFrameCallback` sync (`HQ-008`)
- [x] `SKILL-016` (2026-12-01) — Ported `useSwipeSheet` mobile bottom-sheet dismiss, stretched card hit-targets (`after:inset-0` / `relative z-10`), canonical `/home` → `/` redirect, and `>= 44px` touch target audit (`HQ-008`; Map/HOF/Search parts N/A)
- [N/A] `SPEED-001` (2026-11-28) — Video annotator utils only apply to league run verification apps
- [x] `SPEED-002` (2026-11-28) — Cross-app sync protocol equivalent (`HQ-002`)
- [x] `SPEED-003` (2026-11-29) — Adapted build-time `1200×630` Resvg OG + Schema.org JSON-LD pipeline & daily cron in `HQ-007` (Express entity APIs N/A)
- [N/A] `SPEED-004` (2026-11-29) — 7-provider video proof resolver/modal only applies to run-verification apps
- [N/A] `SPEED-005` (2026-11-29) — Stacked map spot picker & compass heading hook only apply to Mapbox apps
- [N/A] `SPEED-006` (2026-11-29) — Pinned athlete retention card & setter display only apply to league apps
- [N/A] `SPEED-007` (2026-11-29) — Mapbox GL v3 3D globe only applies to league map apps
- [N/A] `SPEED-008` (2026-11-29) — Compare drawer & `⌘K` Command Palette intentionally skipped to preserve HQ Low-Lift discipline
- [x] `SPEED-009` (2026-11-29) — Cherry-picked `resolve.dedupe` in `vite.config.ts` (`HQ-007`; league inspector fixes N/A)
- [x] `SPEED-010` (2026-11-29) — Solo `y=0` header, 4-app switcher keyboard a11y, and `typecheck && lint && test` CI gate synced (`HQ-007`)
- [x] `SPEED-011` (2026-11-29) — Cherry-picked `npm run clean` build gate, `noindex` `404.html`, and solo `y=0` header parity (`HQ-007`; Express CSP/Brotli/two-phase snapshot N/A)
- [x] `SPEED-012` (2026-12-01) — Ported CSP-safe `<link rel="stylesheet">` Google Fonts and `noindex, nofollow` 404 alignment (`HQ-008`)
- [x] `SPEED-013` (2026-12-01) — Added unified 4-metric Global Parkour Mission (`100 / 1K / 1K / 10K`) strip on Home (`HQ-008`)
- [N/A] `SPEED-014` (2026-12-01) — Rules Video Studio v2 (`mediabunny` 4K MP4 export) is domain-specific to `apexspeedrun`
- [N/A] `SPEED-015` (2026-12-01) — Rules Video Studio v3 is domain-specific to `apexspeedrun`
- [x] `SPEED-016` (2026-12-01) — Ported multi-clip auto-advance in `HeroMediaReel`, same-route scroll-to-top, and `min-h-[44px]` desktop nav targets (`HQ-008`)
- [x] `SPEED-017` (2026-12-01) — Ported `isDegradedMetricSet()` (>50% drop / `<=0` guard) into `sync-ecosystem-stats.ts` (`HQ-008`; Express/Mapbox/HOF parts N/A)
- [x] `SPEED-018` (2026-12-01) — Unified Hero geo readout (`countries · cities · spots`) (`HQ-008`; live ticker fold fix N/A)
- [N/A] `SPEED-019` (2026-12-01) — Dark-hero gradient border seam & PWA button sizing N/A for HQ's static bordered header
- [x] `SPEED-020` (2026-12-01) — Ported `useSwipeSheet` bottom-sheet modal, stretched card hit-targets, interactive Mission bars, and canonical `/` redirect (`HQ-008`; league compare/search/OG flags N/A)
- [x] `SPEED-021` (2026-12-01) — Aligned active-app hairline border inside `APEX APPS` switcher and symmetric 4-app mobile drawer (`HQ-008`)
- [N/A] `APW-001` (2026-11-28) — Express `/api/snapshot` ETag + `localforage` live sheet hydration violates HQ Low-Lift static architecture
- [N/A] `APW-002` (2026-11-28) — Virtualized `@tanstack/react-virtual` leaderboard not used on HQ site
- [x] `APW-003` (2026-11-28) — Adapted static per-route OpenGraph/canonical/JSON-LD prerendering (`scripts/prerender.ts`) + `ErrorBoundary` + 4-app switcher (`HQ-003`, `HQ-004`)
- [x] `APW-004` (2026-11-28) — Cross-app sync protocol equivalent (`HQ-002`)
- [x] `APW-005` (2026-11-29) — Ported `vite:preloadError` reload recovery in `src/main.tsx` (`HQ-007`; remaining items already shipped in `HQ-003`–`HQ-005`)
- [x] `APW-006` (2026-11-29) — Ported strict ESLint v10 (`no-explicit-any: "error"`), non-blocking Google Fonts preload, `resolve.dedupe`, and architectural hairline hero grid (`HQ-007`; Workbox/Mapbox/H2H N/A)
- [x] `APW-007` (2026-11-29) — Ported `ArrowDown` open-and-focus on switcher trigger and active open highlight (`HQ-007`; live ticker & map radar N/A)
- [x] `APW-008` (2026-11-29) — Ported `pointerdown` switcher outside-click, `animation-fill-mode: backwards`, and `prefers-reduced-motion` scroll helpers (`HQ-007`; mobile bottom dock N/A)
- [x] `APW-009` (2026-11-29) — Standardized `APEX_ECOSYSTEM.md` and HQ APW copy on **Level-Up System** (`0–100+`) and added Vitest guard against terminology drift (`HQ-007`)
- [x] `APW-010` (2026-11-29) — Added `npm ci --no-audit --no-fund || npm install --no-audit --no-fund` workflow resilience in `.github/workflows/deploy.yml` (`HQ-007`)
- [N/A] `APW-011` (2026-11-29) — Persistent Mapbox Static Images OG disk cache only applies to Mapbox spot-card apps
- [x] `APW-012` (2026-12-01) — Ported CSP-safe `<link rel="stylesheet">` Google Fonts, unified `noindex, nofollow` 404, and removed stale `bun.lock` (`HQ-008`)
- [N/A] `APW-013` (2026-12-01) — Athlete activity streaks, HOF boards, and Compare matrix are APW-specific
- [N/A] `APW-014` (2026-12-01) — Home live ticker seam and icon-only mobile nav dock are league-specific
- [x] `APW-015` (2026-12-01) — Ported canonical `/home` → `/` redirect, `useSwipeSheet` mobile bottom-sheet hook, `React.memo` header/footer, `min-h-[44px]` desktop nav targets, and live geographic readout (`HQ-008`; Map/Submit/Passport parts N/A)
- [x] `APW-016` (2026-12-01) — Ported stretched full-card hit-target pattern (`after:inset-0` / `relative z-10`) onto `EcosystemAppCard` (`HQ-008`; pinned athlete card N/A)