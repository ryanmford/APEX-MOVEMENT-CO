# APEX HQ — Transferable Upgrades Ledger

Tracks **transferable** UI, UX, performance, accessibility, and design-system upgrades built in **APEX MOVEMENT / HQ** (`HQ-###`) so sister Apex repos (`apexskillrun`, `apexspeedrun`, `apexparkourworld`) can inspect, port, and improve upon them.

Keep entries concise (4–6 lines). Do **not** log HQ-only marketing copy or cohort date updates here.

---

## Shipped Here (Available for Sister Apps)

### [HQ-013] 2026-12-07 — True `#root` Static HTML SSR Prerendering + Hydration, `SPEED-039` Fire Orange / Free Run Blue Triad, Retina `640×800` De-Dithered Hero Media & Scroll/Drawer History Fixes
* **Files:** `APEX_ECOSYSTEM.md`, `UPGRADES.md`, `package.json`, `vite.config.ts`, `index.html`, `.gitignore`, `public/media/apex-hero-{1,2,3}.{mp4,webp}`, `scripts/prerender.ts`, `src/{types.ts,App.tsx,main.tsx}`, `src/contexts/AppContext.tsx`, `src/layouts/RootLayout.tsx`, `src/components/Navigation.tsx`, `src/lib/{apex-utils,hq-og,route-preload}.ts`, `src/data/{index.tsx,coach.ts,ecosystem-stats.json}`, `src/pages/{Home,Coach}.tsx`, `src/lib/__tests__/hq-core.test.ts`
* **Change:** Upgraded `scripts/prerender.ts` + `src/main.tsx` from head-only meta injection to true build-time `react-dom/server` (`renderToString` + `StaticRouter`) HTML prerendering into `<div id="root">` for `/` and `/coach` with zero-Suspense synchronous `hydrateRoot` boot; synced `SPEED-039` Fire Orange (`#fe732c` / dark `#ff9840` / light `#cf4108`) for Speed Run and swapped Free / Free Run to Electric Blue (`#3b82f6`) across `APEX_ECOSYSTEM.md`, UI accents, and Resvg OG cards; re-mastered `apex-hero-{1,2,3}` to `640×800` (`2×` Retina `4:5`) de-dithered High Profile H.264 `+faststart` MP4s + WebP posters, deferred standby `apex-hero-2.mp4` arming to ~1.8s pre-end, preloaded `jetbrains-mono-latin.woff2`, and gated idle chunk prefetch on `requestIdleCallback` + `!isSlowConnection()`; fixed `RootLayout` `?modal=` `POP` scroll-yank (skipping same-pathname query transitions), `Navigation` mobile drawer `history.back()` race on external `target="_blank"` clicks (`replaceState`), and `EcosystemAppCard` double focus rings (`has-[h3_a:focus-visible]:ring-2`), while enforcing `NODE_ENV="production"` in `vite.config.ts` + `npm run typecheck` in `npm run build`.
* **Applies To:** `apexparkourworld` (mirror `SPEED-039` `#fe732c` Speed Run + `#3b82f6` Free Run discipline color swap, true `#root` static SSR prerendering, and `?modal=` same-pathname `POP` scroll guard), `apexskillrun`, `apexspeedrun` (true `#root` static SSR prerendering, deferred A/B standby video arming, `has-[h3_a:focus-visible]:ring-2` stretched-card focus ring, and mobile drawer external-link `replaceState` fix)

### [HQ-012] 2026-12-06 — `Style → Free Run` Constitution Sync, `unicode-range` `latin-ext` Variable Fonts, Un-Waterfalled `/coach` Boot, `Save-Data` Video Diet, Atomic Drawer→Modal History & Square Brand Icons
* **Files:** `APEX_ECOSYSTEM.md`, `UPGRADES.md`, `package.json`, `package-lock.json`, `vite.config.ts`, `index.html`, `public/{favicon-32x32,apple-touch-icon,logo-512}.png`, `public/fonts/*-latin{,-ext}.woff2`, `src/index.css`, `src/main.tsx`, `src/lib/{apex-utils,route-preload}.ts`, `src/data/index.tsx`, `src/contexts/AppContext.tsx`, `src/hooks/useModalBehavior.ts`, `src/components/Navigation.tsx`, `src/pages/Home.tsx`, `src/lib/__tests__/hq-core.test.ts`
* **Change:** Synced `APW-023`'s `Style → Free / Free Run` 3rd-discipline rename across canonical `APEX_ECOSYSTEM.md`, HQ copy (`src/data/index.tsx`), and Vitest guards; added `unicode-range`-split `latin` + `latin-ext` variable `.woff2` subsets (`Space Grotesk`, `Inter`, `JetBrains Mono`) with full weight ranges; un-waterfalled direct `/coach` (and alias) cold boots by firing `preloadCoachRoute()` in `src/main.tsx` before `createRoot`; suppressed `HeroMediaReel` MP4 downloads (`src`/`preload`) under `prefers-reduced-motion` or `Save-Data` (`isSaveDataEnabled()`); eliminated the `history.back()` + `setTimeout(0)` race when opening `Inquiries` from the mobile drawer via atomic `openModal('inquiries', { replace: true })` and upgraded `useModalBehavior` visibility checks (`getClientRects()`); generated square `32×32` favicon, `180×180` `apple-touch-icon`, and `512×512` `Organization.logo` PNGs; replaced deprecated `lucide-react` brand social imports with inline SVGs (including the `X` mark) and bumped Vite `8.4`, `@vitejs/plugin-react` `6.3`, Tailwind `4.3.5`, React Router `7.18.7`, Lucide `1.88`, Node `>=22.18.0`, and `vitest` `isolate: false`.
* **Applies To:** `apexspeedrun`, `apexskillrun` (sync `APW-023` `Style → Free Run` copy, self-host `unicode-range` `latin` + `latin-ext` `.woff2` fonts, and upgrade to Vite 8 / `@vitejs/plugin-react@6`), `apexparkourworld` (atomic drawer→modal history replacement & Vite 8 upgrade)

### [HQ-011] 2026-12-05 — Self-Hosted Variable WOFF2 Fonts, Prerender SHA-256 CSP, Full-Funnel UTM Forwarding, History-Driven Overlays & `/coach` Conversion Upgrade
* **Files:** `APEX_ECOSYSTEM.md`, `package.json`, `index.html`, `src/index.css`, `public/fonts/{space-grotesk,inter,jetbrains-mono}-latin.woff2`, `public/autumn.webp`, `src/data/ecosystem-stats.json`, `src/types.ts`, `src/lib/apex-utils.ts`, `src/lib/route-preload.ts`, `scripts/prerender.ts`, `src/App.tsx`, `src/contexts/AppContext.tsx`, `src/components/{SEO,ModalShell,Navigation,Footer,InquiriesList}.tsx`, `src/data/{index.tsx,coach.ts}`, `src/pages/{Home,Coach,NotFound}.tsx`, `src/lib/__tests__/hq-core.test.ts`
* **Change:** Replaced render-blocking external Google Fonts CSS with self-hosted subsetted variable `.woff2` fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`) + same-origin preloads, re-encoded `autumn.webp` (`132 KB` → `49 KB`), added intrinsic `width`/`height` across all `<img>` tags, and started `HeroMediaReel` deterministically on clip `0` for a 100% LCP preload hit rate; added `sessionStorage` `utm_*` capture + downstream `buildTrackedUrl` forwarding onto Calendly/Skool/Shop/Substack/sister links, `preloadCoachRoute()` chunk warm-up, static redirect stubs (`/home`, `/apply`, `/mentorship`, `/certifications`, `/inquiries`, `/contact`), neutral brand `og:title`/`og:description` on `404.html`, and prerender-injected SHA-256 `<meta http-equiv="Content-Security-Policy">`; upgraded `?modal=` overlays and the mobile nav drawer with hardware Back-button history dismissal and coarse-pointer `navigator.share` (`"Shared"` vs `"Copied"`); refined `/coach` with an obsidian cohort status bar, `.hq-arch-grid` continuity, state-aware `primaryCtaLabel` (`Apply for Q1 2027` when sold out), 3-step enrollment strip, and direct `mailto:` B2B production brief routing.
* **Applies To:** `apexparkourworld`, `apexskillrun`, `apexspeedrun` (self-hosted variable `.woff2` subsetting, SHA-256 prerender CSP `<meta>`, deterministic clip-0 LCP poster preload, and `sessionStorage` UTM forwarding)

### [HQ-010] 2026-12-02 — Full Micro-Audit Hardening: A/B Video Fallback Recovery, Swipe-Sheet Timer Hygiene, Trailing Scroll Save & A11y/SEO Polish
* **Files:** `index.html`, `metadata.json`, `src/index.css`, `src/App.tsx`, `src/contexts/AppContext.tsx`, `src/layouts/RootLayout.tsx`, `src/hooks/useModalBehavior.ts`, `src/hooks/useSwipeSheet.ts`, `src/components/ModalShell.tsx`, `src/components/Navigation.tsx`, `src/components/Footer.tsx`, `src/pages/Home.tsx`, `src/pages/Coach.tsx`, `src/pages/NotFound.tsx`, `src/data/index.tsx`, `src/data/coach.ts`, `src/lib/apex-utils.ts`, `scripts/prerender.ts`, `.github/workflows/deploy.yml`, `src/lib/__tests__/hq-core.test.ts`
* **Change:** Fixed `HeroMediaReel` fallback-clip trap (kept `<video>` slots mounted + guarded sourceless standby clicks before `standbyArmed`, delayed hiding LCP poster until `readyState >= 2`, switched immediately on `onNextError`, and removed `StrictMode` double-advance); cancelled `useSwipeSheet` snap-back timers cleanly, guarded in-flight dismissals, cleared backdrop transition, and added `touch-none` on modal backdrop/header handle; added desktop scrollbar-width compensation (`--hq-scrollbar-comp`) and visible-element initial focus filtering in `useModalBehavior`; added trailing-edge + cleanup scroll persistence and route-scoped drawer/modal auto-close in `RootLayout`/`AppContext`; isolated `localStorage` `try/catch` for storage-blocked `?theme=` handoffs and made `buildSisterAppUrl` hash-safe; fixed tablet `2×2` hairline grid dividers, safe-area `scroll-padding-top`/`scroll-mt`, dark-mode WCAG AA contrast (`dark:text-zinc-400`), `focus-visible` ring parity, `ModalShell` clipboard fallback + `aria-live`, dynamic `CONFIG.cohort` CTA getters, lazy-loaded secondary routes, callback-safe `prerender.ts` replacer + origin-aware JSON-LD + Home LCP poster preload, and post-build CI Vitest verification.
* **Applies To:** `apexparkourworld`, `apexskillrun`, `apexspeedrun` (`useSwipeSheet` snap-back timer fix, `useModalBehavior` scrollbar compensation + visible focus filter, `RootLayout` trailing scroll flush, storage-isolated `?theme=` bootstrap, and hash-safe `buildSisterAppUrl`)

### [HQ-009] 2026-12-02 — Speed Run Audit Sync (`SPEED-022`–`SPEED-032`): Canonical Promo & Attribution Constitution, Mobile GPU Diet, `POP` Scroll Restoration & Hairline Polish
* **Files:** `APEX_ECOSYSTEM.md`, `AGENTS.md`, `index.html`, `src/hooks/useModalBehavior.ts`, `src/layouts/RootLayout.tsx`, `src/components/Navigation.tsx`, `src/components/ModalShell.tsx`, `src/components/ErrorBoundary.tsx`, `src/components/InquiriesList.tsx`, `src/data/index.tsx`, `src/pages/Home.tsx`, `src/pages/Coach.tsx`, `scripts/sync-ecosystem-stats.ts`, `scripts/prerender.ts`, `src/lib/__tests__/hq-core.test.ts`
* **Change:** Codified `SPEED-032`’s cross-app Promo, Commercialization & Attribution Policy (free-only personal profiles, single rotated footer cap, slim unsponsored Adopt strip, Colorado/US `Apex Denver` geo-targeting, `3×` gym-profile `/coach` weighting, UTM standard, and `Apex Movement CO` switcher/footer convention) in canonical `APEX_ECOSYSTEM.md`; aligned HQ switcher (`APEX MOVEMENT CO`) and added a clean `mailto:apexmovement@gmail.com` Course & Ecosystem Sponsorships row in `InquiriesList` (no `target="_blank"` on `mailto:`); stripped unconditional mobile `backdrop-blur` on `Navigation` and `ModalShell` (`sm:backdrop-blur-*` only), bumped desktop header CTAs to `min-h-[44px]`, replaced broad `transition-all` with targeted transitions, purged negative-margin focus-ring bleeds on Home’s Mission/Resource rows, and unified dark hairline borders to `white/[0.08]`; added `e.defaultPrevented` `Escape` guard in `useModalBehavior`, upgraded `RootLayout` to `pathname`-keyed `POP` scroll restoration (ignoring `?modal=` query changes), polished `ErrorBoundary` with `Return Home`, added retry backoff to `sync-ecosystem-stats.ts`, `SITE_ORIGIN` env override to `prerender.ts`, and `JetBrains Mono` splash font parity in `index.html`.
* **Applies To:** `apexparkourworld`, `apexskillrun`, `apexspeedrun` (canonical Section 7 constitution in `APEX_ECOSYSTEM.md` + `mailto:` target hygiene + Vitest mobile backdrop-blur guard)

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
- [x] `SKILL-017` (2026-12-05) — Borderless `44×44` ghost switcher trigger, neutral active-app hairline, and clean mobile drawer already synced (`HQ-008`, `HQ-009`)
- [N/A] `SKILL-018` (2026-12-05) — Mapbox geolocation, regional setter filters, and inline Send Submission modal are league-specific
- [x] `SKILL-019` (2026-12-05) — Canonical commercialization policy (`SPEED-032`), `Apex Movement CO` branding, and `sm:backdrop-blur-*` mobile GPU diet synced (`HQ-009`)
- [N/A] `SKILL-020` (2026-12-05) — Multi-provider video embed timestamps and athlete profile filters are league-specific
- [x] `SKILL-021` (2026-12-05) — Ported neutral brand `og:title`/`og:description` on `404.html`, static alias redirect stubs (`/home`, `/apply`, `/mentorship`, `/certifications`, `/inquiries`, `/contact`), `shareOrCopyUrl`, and `preloadCoachRoute` chunk preloading (`HQ-011`)
- [N/A] `SKILL-022` (2026-12-05) — Zero-auth GAS video submission relay intentionally deferred on HQ
- [N/A] `SKILL-023` (2026-12-05) — Skill Run Send/Challenge submission form and rating guidelines are league-specific
- [N/A] `SKILL-024` (2026-12-05) — GAS Drive resumable upload relay is league-specific
- [N/A] `SKILL-025` (2026-12-05) — GAS Drive multipart fallback is league-specific
- [N/A] `SKILL-026` (2026-12-05) — Submission confirmation states and city autocomplete are league-specific
- [N/A] `SKILL-027` (2026-12-05) — GAS multipart upload reliability fix is league-specific
- [N/A] `SKILL-028` (2026-12-05) — Media proof toggle and GAS script streamlining are league-specific
- [x] `SKILL-029` (2026-12-05) — Documented Skill Run's updated 5-tier `LVL 1–100` scale (`1–19 / 20–39 / 40–59 / 60–79 / 80–100`) in canonical `APEX_ECOSYSTEM.md` (`HQ-011`; rating math N/A on HQ)
- [N/A] `SKILL-030` (2026-12-05) — Mapbox outdoor terrain tiles and submission coordinate picker are league-specific
- [N/A] `SKILL-031` (2026-12-05) — Challenge submission modal spot defaults are league-specific
- [N/A] `SKILL-032` (2026-12-05) — Mapbox pin auto-zoom and cluster inspect are league-specific
- [N/A] `SKILL-033` (2026-12-05) — Submission modal copy and country display formatting are league-specific
- [N/A] `SKILL-034` (2026-12-05) — Send proof verification pipeline is league-specific
- [N/A] `SKILL-035` (2026-12-05) — Challenge submission video upload constraints are league-specific
- [x] `SKILL-036` (2026-12-05) — Moved Vite build plugins (`@tailwindcss/vite`, `@vitejs/plugin-react`) to `devDependencies` and verified `>= 44px` touch targets (`HQ-011`; submission modal parts N/A)
- [x] `SKILL-037` (2026-12-06) — Ported dedicated square `32×32` favicon, `180×180` `apple-touch-icon`, and `512×512` brand icon assets (`HQ-012`; Workbox PWA, Setters leaderboard, and local Session Queue N/A on static HQ)
- [N/A] `SKILL-038` (2026-12-06) — Multi-country athlete parsing and passport flag rendering are league-specific
- [N/A] `SKILL-039` (2026-12-06) — GAS CSP connect-src relay whitelist and submission form polish are league-specific
- [N/A] `SKILL-040` (2026-12-06) — Entity inspector header portal and challenge tab filters are league-specific
- [N/A] `SKILL-041` (2026-12-06) — 5-minute service-worker snapshot refresh is league-specific (HQ syncs static build-time stats)
- [N/A] `SKILL-042` (2026-12-06) — 9:16 athlete/send story share cards are league-specific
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
- [x] `SPEED-022` (2026-12-02) — Ported `sync-ecosystem-stats.ts` retry backoff, `SITE_ORIGIN` override in `prerender.ts`, `JetBrains Mono` splash font, and `min-h-[44px]` desktop header CTAs (`HQ-009`; hero A/B video & canonical `/` already in `HQ-008`; Mapbox/Express/search parts N/A)
- [N/A] `SPEED-023` (2026-12-02) — Entity inspector popup overhaul N/A on static HQ site (`ModalShell` already `max-w-lg` / 512px)
- [N/A] `SPEED-024` (2026-12-02) — Inspector hairline rank list, Team/Region parity, and H2H search are league-specific
- [N/A] `SPEED-025` (2026-12-02) — Inspector 2026 radar, `navigateToEntity`, and Team Vault are league-specific
- [N/A] `SPEED-026` (2026-12-02) — Inspector primitives (`InspectorSegmentedControl`/`InspectorSortMenu`), worker sim offload, and `animate-in` purge are league-specific
- [N/A] `SPEED-027` (2026-12-02) — Worker sim pre-indexing and inspector sort/tablist keyboard nav are league-specific (cherry-picked safe `mailto:` no-`target="_blank"` handling into `InquiriesList` in `HQ-009`)
- [x] `SPEED-028` (2026-12-02) — Ported desktop-only `sm:backdrop-blur-*` mobile GPU diet, `white/[0.08]` hairline unification, and targeted transitions (`HQ-009`; `ASRPrimitives`/virtualized tables/HOF/Onboarding N/A)
- [x] `SPEED-029` (2026-12-02) — Ported `ErrorBoundary` fallback polish (`rounded-xl`, `Return Home`, focus rings) and mobile blur diet (`HQ-009`; `parseCalendarDate`/`CountUp`/league tables N/A)
- [x] `SPEED-030` (2026-12-02) — Purged negative-margin focus-ring bleeds on Home Mission/Resource lists and aligned `white/[0.08]` hairlines (`HQ-009`; `@types/react` already installed; league inspector/HOF/submit parts N/A)
- [x] `SPEED-031` (2026-12-02) — Ported `e.defaultPrevented` `Escape` guard in `useModalBehavior` and `pathname`-keyed `POP` scroll restoration in `RootLayout` (`HQ-009`; league season lock-in/forward stack/search/hydration parts N/A)
- [x] `SPEED-032` (2026-12-02) — Codified cross-app Promo, Commercialization & Attribution Policy in canonical `APEX_ECOSYSTEM.md`, standardized `APEX MOVEMENT CO` switcher naming, and added `mailto:apexmovement@gmail.com` sponsorship channel to `InquiriesList` (`HQ-009`; runtime promo rotator & Adopt strip intentionally skipped on HQ parent hub)
- [x] `SPEED-033` (2026-12-05) — Added `engines.node >= 22.0.0` in `package.json` and neutral brand `og:title`/`og:description` fallback on `404.html` (`HQ-011`; athlete/course tabs N/A)
- [N/A] `SPEED-034` (2026-12-05) — Mapbox compact attribution positioning is Mapbox-specific
- [x] `SPEED-035` (2026-12-05) — Injected SHA-256 hashed `<meta http-equiv="Content-Security-Policy">` at prerender time alongside self-hosted WOFF2 fonts and `--safe-bottom` clearance (`HQ-011`)
- [x] `SPEED-036` (2026-12-06) — Ported `Save-Data` + `prefers-reduced-motion` hero MP4 download suppression, `getClientRects()` focusable visibility check in `useModalBehavior`, atomic drawer→modal history replacement, and `vitest` `isolate: false` (`HQ-012`; WebGL keep-alive, data worker, and frame-step video audit N/A)
- [N/A] `SPEED-037` (2026-12-06) — Course leaderboard tie-break badges and inspector splits are league-specific
- [N/A] `SPEED-038` (2026-12-06) — Mapbox course cluster flyTo and athlete run comparison are league-specific
- [x] `SPEED-039` (2026-12-07) — Synced Speed Run Fire Orange (`#fe732c` / dark `#ff9840` / light `#cf4108`) across `APEX_ECOSYSTEM.md`, HQ switcher/cards/hero/mission bars, and Resvg OG cards, swapping Free / Free Run to Electric Blue (`#3b82f6`) (`HQ-013`)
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
- [N/A] `APW-017` (2026-12-05) — 7-provider video embed timestamp parsing is league-specific
- [x] `APW-018` (2026-12-05) — Ported static `/home` (plus `/apply`, `/mentorship`, `/certifications`, `/inquiries`, `/contact`) HTML redirect stubs, `shareOrCopyUrl` native Web Share helper, `preloadCoachRoute` chunk preloading, and hardware Back-button modal/drawer dismissal (`HQ-011`)
- [x] `APW-019` (2026-12-05) — `Apex Movement CO` switcher/footer branding and desktop-only `sm:backdrop-blur-*` GPU diet already aligned (`HQ-009`)
- [x] `APW-020` (2026-12-05) — Ported neutral brand `og:title`/`og:description` on `404.html` while keeping `<title>` `Page Not Found` and `noindex, nofollow` (`HQ-011`)
- [x] `APW-021` (2026-12-05) — Ported `"Shared"` vs `"Copied"` `ModalShell` share feedback and URL-driven `?modal=` Back-button history semantics (`HQ-011`; scrollbar compensation already shipped in `HQ-010`)
- [x] `APW-022` (2026-12-06) — Ported `unicode-range`-split `latin` + `latin-ext` variable `.woff2` subsets and un-waterfalled pre-`createRoot` `/coach` chunk preloading in `src/main.tsx` (`HQ-012`; 9:16 Story cards, Spot Pioneer ledger, and Express SSR LRU cache N/A)
- [x] `APW-023` (2026-12-06) — Synced `Style → Free / Free Run` discipline rename across canonical `APEX_ECOSYSTEM.md`, HQ APW copy (`src/data/index.tsx`), and Vitest guards (`HQ-012`; IndexedDB snapshot migration N/A)
- [x] `APW-024` (2026-12-06) — Hover/focus route prefetching, prerender SHA-256 CSP `<meta>`, and `sessionStorage` UTM forwarding already active on HQ (`HQ-011`–`HQ-013`; Map queue & video audit strip N/A)