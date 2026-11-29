# APEX ECOSYSTEM — Shared Constitution

Canonical cross-app standards for the 4 Apex web apps. App-specific rules live in each repo's `AGENTS.md`; transferable upgrades live in each repo's `UPGRADES.md`.

## 1. The 4 Apps & Hard Boundaries (Never Cross-Contaminate)
| Prefix | Repo | Canonical URL | Domain & Ownership | Must Never Leak Out |
| :--- | :--- | :--- | :--- | :--- |
| `HQ` | `ryanmford/APEX-MOVEMENT-CO` | `https://apexmovement.co` | Parent brand & portfolio hub: APEX Method mentorship (`/coach`), community, gym, ecosystem index | Static `CONFIG.cohort` marketing/application flows |
| `APW` | `ryanmford/apexparkourworld` | `https://ryanmford.github.io/apexparkourworld` *(custom domain migration planned)* | Unified career progression ledger for Players (Level-Up System `0–100+` across Speed/Skill/Style + Foundations), Setters, Unified Spot Map, and Coaches (`0–400` certs) | Level-Up progression math, coach 4-track scoring, lowercase search placeholder rule |
| `SPEED` | `ryanmford/apexspeedrun` | `https://apexspeedrun.com` | Speed parkour league: timed Courses, Runs, Athletes, Locomotive Quotient (LQ), Shunt Test / Cap Stones | Speed-specific timing/LQ/shunt/capstone scoring math |
| `SKILL` | `ryanmford/apexskillrun` | `https://apexskillrun.com` | Skill parkour league: **Challenges**, **Sends**, `LVL 1–100` (5-tier scale), Setters, Spots/Map | Skill-specific 5-tier rating math, setter badges, Challenge/Send terminology |

## 2. Shared Brand Voice
* Direct. Declarative. Minimalist. Treat the user as smart.
* Short sentences and paragraphs (1–3 sentences max). Clear contrasts. Zero jargon, clichés, or hustle-culture marketing fluff.
* Professional authority ("Professional Boredom" / "Professional Excellence")—never rebellious skater/punk tropes.
* **Level-Up System Terminology (`APW-009`):** Always refer to APW progression as the **Level-Up System** (`levels`, `level-ups`, `level-up tiers` from `0` to `100+`, `Zero` through `Ether`). Never refer to it using physical wearable/apparel metaphors.
* *Narrative Exception:* First-person storytelling ("I"/"we") is permitted strictly in biographical founder sections (e.g., Ryan Ford's story on `/coach`), not in generic UI chrome or feature copy.

## 3. Shared Visual & Accent System
* **Tri-App Accent Mapping:**
  * **Speed / Apex Speed Run:** Electric Blue (`#3b82f6`)
  * **Skill / Apex Skill Run:** Electric Violet (`#a855f7`)
  * **Style:** Orange (`#f97316`)
  * **APW / HQ Primary Chrome:** Monochrome Obsidian/Platinum (`#030303` / `#09090b` dark, `#FAFAFA` / `#FFFFFF` light)
* **Dual-Theme Discipline:** Support both Dark and Light modes cleanly via Tailwind v4 `@custom-variant dark (&:where(.dark, .dark *));`, persisted `localStorage` (+ cross-tab `storage` sync), pre-paint `<script>` in `index.html`, and synced `<meta name="theme-color">`. No hardcoded dark-only surfaces outside full-bleed media overlays.
* **Typography:** Display (`font-display` — `Space Grotesk`) for headings/labels, Sans (`font-sans` — `Inter`) for body, Mono (`font-mono tabular-nums` — `JetBrains Mono`) for all numbers, ranks, times, dates, and metrics. Load Google Fonts non-blocking (`rel="preload" as="style"` + `media="print" onload`).

## 4. Shared Mobile, Performance & Reliability Standards
* **Low-Lift Engineering Doctrine:** Favor flat precomputed arrays, cached/build-time snapshots, static configs, and direct external links over unnecessary backend complexity.
* **Mobile-First Ergonomics:** Solo `y=0` top header across routes, thumb-reachable controls, `>= 44px` touch targets, `scroll-padding-top` clearance for sticky headers, `prefers-reduced-motion` smooth-scroll guards, skip-to-content link, and semantic `<a>` tags instead of `window.open` for external links.
* **iOS Safari Zoom Prevention:** Never use font sizes `< 16px` (`text-base` / `text-[16px]`) on `<input>`, `<textarea>`, or `<select>`.
* **List Rendering:** No heavy `backdrop-blur` or stacked GPU effects inside repeated/virtualized list rows.
* **Zero Raw Flashes:** Always render `#root:empty` theme-matched splash CSS, `Skeletons` during fetches, and polished empty states for null results.
* **Public Asset Hygiene:** Never commit or deploy `public/assets/aistudio/` screenshots (add `public/assets/aistudio/` to `.gitignore` and guard with a test). Compress portrait photography to lowercase `.webp` before shipping.

## 5. Cross-App Navigation & Theme Handoff Contract
* **Symmetric 4-App Switcher:** Every app's top header includes a keyboard-accessible **Apex Apps** switcher (`role="menu"`, `pointerdown` outside-click, `ArrowDown` open-and-focus on trigger, `ArrowUp`/`ArrowDown`/`Home`/`End`/`Escape`, `min-h-[44px]` trigger) linking to all 4 apps (`HQ`, `APW`, `SPEED`, `SKILL`) with the current app listed first.
* **Theme Handoff (`?theme=dark|light`):** Cross-app links use `buildSisterAppUrl(url, { path, theme })`. Receiving apps read `?theme=` in their pre-paint `index.html` script, persist it to `localStorage`, apply `.dark` immediately, and strip `?theme` via `window.history.replaceState`.

## 6. Tier-1 Universal Primitives (All 4 Repos)
Every Apex web repo—static or data-backed—must maintain these baseline primitives:
1. **`ErrorBoundary` + `vite:preloadError`** recovery in `src/main.tsx` (15s `sessionStorage`-throttled reload) plus `resolve.dedupe: ['react', 'react-dom']` in `vite.config.ts`.
2. **`useModalBehavior`** (LIFO stack, reference-counted body scroll lock, `Escape` close, `Tab`/`Shift+Tab` focus trap, and focus restoration) for all modals and mobile drawers.
3. **Build-Time Static Prerendering (`scripts/prerender.ts`)** writing true per-route `<title>`, `<meta name="description">`, `<link rel="canonical">`, `1200×630` `og:image` PNG cards (`og:image:width`/`height`/`alt`), `name="twitter:*"`, JSON-LD, `noindex` `404.html`, `.nojekyll`, `robots.txt`, and `sitemap.xml`.
4. **CI Quality Gate:** Run `npm ci --no-audit --no-fund || npm install --no-audit --no-fund` followed by `npm run typecheck && npm run lint && npm test` (strict ESLint v10 `no-explicit-any: "error"` + `tsc --noEmit` + `vitest run`) before `npm run build` in GitHub Actions deploy workflows.