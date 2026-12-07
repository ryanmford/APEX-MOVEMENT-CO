# APEX ECOSYSTEM — Shared Constitution

Canonical cross-app standards for the 4 Apex web apps. App-specific rules live in each repo's `AGENTS.md`; transferable upgrades live in each repo's `UPGRADES.md`.

## 1. The 4 Apps & Hard Boundaries (Never Cross-Contaminate)
| Prefix | Repo | Canonical URL | Domain & Ownership | Must Never Leak Out |
| :--- | :--- | :--- | :--- | :--- |
| `HQ` | `ryanmford/APEX-MOVEMENT-CO` | `https://apexmovement.co` | Parent brand & portfolio hub (**Apex Movement CO** in header/switchers/footers; **Apex Movement** in prose): Apex Method Mentorship (`/coach`), community, gym, ecosystem index | Static `CONFIG.cohort` marketing/application flows |
| `APW` | `ryanmford/apexparkourworld` | `https://ryanmford.github.io/apexparkourworld` *(custom domain migration planned)* | Unified career progression ledger for Players (Level-Up System `0–100+` across Speed/Skill/Free + Foundations), Setters, Unified Spot Map, and Coaches (`0–400` certs) | Level-Up progression math, coach 4-track scoring, lowercase search placeholder rule |
| `SPEED` | `ryanmford/apexspeedrun` | `https://apexspeedrun.com` | Speed parkour league: timed Courses, Runs, Athletes, Locomotive Quotient (LQ), Shunt Test / Cap Stones | Speed-specific timing/LQ/shunt/capstone scoring math |
| `SKILL` | `ryanmford/apexskillrun` | `https://apexskillrun.com` | Skill parkour league: **Challenges**, **Sends**, `LVL 1–100` (5-tier scale: `1–19`, `20–39`, `40–59`, `60–79`, `80–100`), Setters, Spots/Map | Skill-specific 5-tier rating math, setter badges, Challenge/Send terminology |

## 2. Shared Brand Voice
* Direct. Declarative. Minimalist. Treat the user as smart.
* Short sentences and paragraphs (1–3 sentences max). Clear contrasts. Zero jargon, clichés, or hustle-culture marketing fluff.
* Professional authority ("Professional Boredom" / "Professional Excellence")—never rebellious skater/punk tropes.
* **Level-Up System Terminology (`APW-009`):** Always refer to APW progression as the **Level-Up System** (`levels`, `level-ups`, `level-up tiers` from `0` to `100+`, `Zero` through `Ether`). Never refer to it using physical wearable/apparel metaphors.
* *Narrative Exception:* First-person storytelling ("I"/"we") is permitted strictly in biographical founder sections (e.g., Ryan Ford's story on `/coach`), not in generic UI chrome or feature copy.

## 3. Shared Visual & Accent System
* **Tri-App Accent Mapping (`SPEED-039`):**
  * **Speed / Apex Speed Run:** Fire Orange (`#fe732c`; dark highlight `#ff9840`, light-mode accessible text/CTA `#cf4108`)
  * **Skill / Apex Skill Run:** Electric Violet (`#a855f7`)
  * **Free / Free Run:** Electric Blue (`#3b82f6`)
  * **APW / HQ Primary Chrome:** Monochrome Obsidian/Platinum (`#030303` / `#09090b` dark, `#FAFAFA` / `#FFFFFF` light; HQ Mentorship `/coach` secondary conversion accent: Warm Amber `#f59e0b` / `#fbbf24`)
* **Dual-Theme Discipline:** Support both Dark and Light modes cleanly via Tailwind v4 `@custom-variant dark (&:where(.dark, .dark *));`, persisted `localStorage` (+ cross-tab `storage` sync), pre-paint `<script>` in `index.html`, and synced `<meta name="theme-color">`. No hardcoded dark-only surfaces outside full-bleed media overlays.
* **Hairline Surface Unification (`SPEED-028`–`SPEED-030`):** Standardize cards, modals, and dividers on crisp `rounded-2xl` surfaces with `border-zinc-200 dark:border-white/[0.08]` (or `border-black/[0.08]`), zero negative-margin focus-ring bleeds, and targeted `transition-colors` / `transition-opacity` instead of broad `transition-all`.
* **Typography:** Display (`font-display` — `Space Grotesk`) for headings/labels, Sans (`font-sans` — `Inter`) for body, Mono (`font-mono tabular-nums` — `JetBrains Mono`) for all numbers, ranks, times, dates, and metrics. Self-host `unicode-range`-split variable `.woff2` subsets (`latin` + `latin-ext`, `font-display: swap`) with same-origin `<link rel="preload" as="font" type="font/woff2" crossorigin>` on primary `latin` subsets, or load Google Fonts via a standard CSP-safe `<link rel="stylesheet">` + `preconnect` (never inline `onload=...` handlers).
* **Shared 4-Metric Network Mission (`SPEED-013` / `SKILL-012` / `APW`):** All four apps align on the same long-term global targets: **100 Countries · 1K Players · 1K Spots (Courses / Challenges) · 10K Clips (Runs / Sends)**.

## 4. Shared Mobile, Performance & Reliability Standards
* **Low-Lift Engineering Doctrine:** Favor flat precomputed arrays, cached/build-time snapshots, static configs, and direct external links over unnecessary backend complexity. Guard build-time and runtime snapshot syncs against degraded upstream payloads (`<= 0` or >50% sudden metric drops).
* **Mobile-First Ergonomics & GPU Diet:** Solo `y=0` top header across routes with `--safe-top` page clearance, thumb-reachable controls, `>= 44px` touch targets (including desktop nav links and CTAs), `scroll-padding-top` clearance for sticky headers, `prefers-reduced-motion` smooth-scroll guards, skip-to-content link, `useSwipeSheet` Pointer-Events swipe-to-dismiss mobile bottom sheets, stretched full-card hit targets (`after:absolute after:inset-0` + `relative z-10` secondary controls), desktop-only backdrop blurs (`sm:backdrop-blur-*` with opaque mobile fallbacks so fixed headers and swipe sheets stay 60fps on mobile), and semantic `<a>` tags instead of `window.open` for external links (never put `target="_blank"` on `mailto:` links).
* **iOS Safari Zoom Prevention:** Never use font sizes `< 16px` (`text-base` / `text-[16px]`) on `<input>`, `<textarea>`, or `<select>`.
* **List Rendering:** No heavy `backdrop-blur` or stacked GPU effects inside repeated/virtualized list rows.
* **Zero Raw Flashes:** Always render `#root:empty` theme-matched splash CSS, `Skeletons` during fetches, and polished empty states for null results.
* **Public Asset Hygiene:** Never commit or deploy `public/assets/aistudio/` screenshots (add `public/assets/aistudio/` to `.gitignore` and guard with a test). Compress portrait photography to lowercase `.webp` and hero video clips with `-movflags +faststart` before shipping. Keep a single lockfile (`package-lock.json`; no stale `bun.lock`).

## 5. Cross-App Navigation & Theme Handoff Contract
* **Symmetric 4-App Switcher:** Every app's top header includes a keyboard-accessible **Apex Apps** switcher (`role="menu"`, borderless `44×44` ghost chevron trigger, `pointerdown` outside-click, `ArrowDown` open-and-focus on trigger, `ArrowUp`/`ArrowDown`/`Home`/`End`/`Escape`, vertical `w-1 h-4` tri-app accent bars, `APEX APPS` mono header) linking to all 4 apps (`APEX MOVEMENT CO`, `APEX PARKOUR WORLD`, `APEX SPEED RUN`, `APEX SKILL RUN`) with the current app listed first.
* **Theme Handoff (`?theme=dark|light`):** Cross-app links use `buildSisterAppUrl(url, { path, theme })`. Receiving apps read `?theme=` in their pre-paint `index.html` script, persist it to `localStorage`, apply `.dark` immediately, and strip only `?theme` via `window.history.replaceState` (preserving `utm_*` and other query params).

## 6. Tier-1 Universal Primitives (All 4 Repos)
Every Apex web repo—static or data-backed—must maintain these baseline primitives:
1. **`ErrorBoundary` + `vite:preloadError`** recovery in `src/main.tsx` (15s `sessionStorage`-throttled reload) plus `resolve.dedupe: ['react', 'react-dom']` in `vite.config.ts`.
2. **`useModalBehavior` + `useSwipeSheet` + History-Driven Overlays** (LIFO stack, reference-counted body scroll lock with `--hq-scrollbar-comp`, `e.defaultPrevented`-guarded `Escape` close, `Tab`/`Shift+Tab` focus trap, focus restoration, zero-re-render Pointer-Events mobile sheet dismissal, hardware Back-button history dismissal for URL modals/mobile drawers, and coarse-pointer `navigator.share` fallback in `shareOrCopyUrl`), plus `pathname`-keyed scroll restoration that restores scroll on browser `POP` without jumping on query-param changes.
3. **Canonical `/` Routing & Build-Time Static Prerendering (`scripts/prerender.ts`):** Canonicalize Home at `/` (with static redirect stubs for `/home` and vanity aliases), prerender static route HTML directly into `<div id="root">` (hydrating cleanly on the client via `hydrateRoot` where static routes exist), render deterministic `1200×630` Resvg OG PNG cards using bundled `.ttf` / font assets (no OS font drift), emit per-route `<title>`, `<meta name="description">`, `<link rel="canonical">`, `og:image:width`/`height`/`alt`, `name="twitter:*"`, JSON-LD, SHA-256 hashed CSP (where static), `noindex, nofollow` `404.html` with neutral brand `og:title`/`og:description` fallback (`APW-020`), `.nojekyll`, `robots.txt`, and `sitemap.xml`, and sync head metadata in place on client navigation without duplicating prerendered tags.
4. **CI Quality Gate:** Pin `"engines": { "node": ">=22.18.0" }`, keep Vite build plugins in `devDependencies`, wire `tsc --noEmit` directly into `npm run build`, and run `npm ci --no-audit --no-fund || npm install --no-audit --no-fund` followed by `npm run typecheck && npm run lint && npm test` (strict ESLint v10 `no-explicit-any: "error"` + `eslint-plugin-react-hooks` + `tsc --noEmit` + `vitest run`) in GitHub Actions deploy workflows.

## 7. Ecosystem Promo, Commercialization & Attribution Policy (`SPEED-032`)
Applies to all data/league apps (`APW`, `SPEED`, `SKILL`); `HQ` (`apexmovement.co`) is the parent commercial hub itself and does not render randomized promo footers.
* **Personal Profiles Are Strictly Free-Only (`scope="player"`):** Never render paid offers, spot sponsorships, gym ads, merch, or commercial promotions on personal player, setter, or coach profiles. Personal profiles keep permanent compact cross-app identity links (`APW` / `Speed Run` / `Skill Run`) and rotate strictly from the free grassroots pool (e.g., `Submit a Run / Send`, `Apex Parkour Skool`, and `Course / Challenge Setter Certification` excluded for already-certified setters). Future athlete-level commercialization is permitted **only** via an explicit per-athlete opt-in sponsor field (`athleteSponsorName` / `athleteSponsorUrl`), never from the global commercial pool.
* **Courses, Challenges, Gyms & Top-Level Pages Are the Commercial Surface (`scope="course"` / `scope="page"`):**
  * Cap every profile/page to strictly **1** non-repeating rotated promo footer card at the bottom.
  * On **unsponsored** outdoor courses/challenges/spots only, pair the rotated footer with a single visually distinct slim **Adopt This Course / Challenge** strip (`mailto:apexmovement@gmail.com`). Never show an Adopt strip on already-sponsored spots (which display their paid top Sponsor pill + 1 rotated bottom card).
* **Geo & Audience Targeting:**
  * **Apex Denver** (`https://apexdenver.com`) is restricted to Colorado/US contexts and nearby GPS (`<= 150 km`, weighted `3×` in Colorado), excluded outside the US, and self-excluded on Apex Denver’s own profile.
  * **Apex Method Mentorship** (`https://apexmovement.co/coach`) is weighted `3×` on Gym profiles and `2×` on general commercial surfaces.
* **Outbound & Full-Funnel Attribution:** Append `utm_source=<app>&utm_medium=promo_footer&utm_campaign=<id>&utm_content=<scope>` to outbound HTTP(S) promo links (e.g., `utm_source=apexspeedrun`). Receiving Apex apps must preserve `utm_*` parameters when stripping `?theme=`, and `HQ` (`apexmovement.co`) persists incoming `utm_*` params in `sessionStorage` to forward them onto downstream conversions (`Calendly`, `Skool`, `Shop`, `Substack`).