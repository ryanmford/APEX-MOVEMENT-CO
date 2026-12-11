# APEX HQ - AI Assistant Guidelines

This file (`AGENTS.md`) is automatically read by the AI assistant at the start of every chat. It serves as our permanent memory for project guidelines, naming conventions, and design rules.

## Core Directive
* **Guide, Don't Override:** Use these guidelines to inform new development and copy decisions. Do not aggressively refactor or override the existing architecture or UI patterns unless explicitly instructed.

## Brand Voice & Copywriting
* **Brand Name:** Use **Apex Movement CO** in header wordmarks, cross-app app-switchers, ecosystem directories, and legal/copyright footers; use **APEX MOVEMENT**, Apex Movement, or simply APEX or Apex in editorial prose and UI headlines.
* **Tone & Perspective:** Direct. Declarative. Minimalist. Treat the user as smart. Use "you" heavily. Avoid "I" or "we" when possible. Speak directly to the user's goals.
* **Structure & Punctuation:** Write in short sentences and paragraphs (1-3 sentences max). Use line breaks instead of commas. Land punchlines on strong, short nouns.
* **Rhetorical Patterns:** Use clear contrasts (e.g., theory vs. practice, amateur vs. professional) and parallel structures. State uncomfortable truths about training and mastery directly.
* **Banned Language:** NO jargon, NO cliches, and NO "cheesy" or "hustle-culture" marketing language.
* **Tactical Diplomacy:** When discussing our methods versus others, maintain "Professional Excellence." We operate quietly and effectively. Avoid rebellious or overly aggressive tropes; we are the standard-bearers, not the underdogs.

## Key Project Concepts
* **The APEX Method:** Our core philosophy and curriculum for movement education. It is systematic, rigorous, and proven.
* **Two Communities:** We serve both dedicated practitioners (learning, training, library) and high-level professionals (coaching, certification, hiring for projects/stunt work).
* **Mastery over Metric:** While data matters, our primary focus is on deep movement mastery, safety, and longevity in the sport.
* **The Ecosystem:** APEX HQ encompasses education (Learn, Library), professional development (Certification, Coaches), and industry execution (Hire, Projects).

## App Development & Feature Mechanics (The "Low-Lift" Doctrine)
* **The "Low-Lift" Engineering Rule:** Whenever possible, do not over-engineer. Unless absolutely necessary, avoid complex algorithms, heavy backend dependencies, or convoluted state management. As much as possible, rely on static data structures (`src/data/index.tsx`), manual booleans, and direct external links for complex flows (like scheduling or payments) until custom builds are strictly required. Do not fix what isn't broken.
* **Cohort Spots & Dates (Single Source of Truth):** All cohort dates, spots left, total spot limits, and promotional banner strings are strictly governed by `CONFIG.cohort` in `src/data/index.tsx`. Whenever updating the number of spots or dates, you MUST update `CONFIG.cohort` in `src/data/index.tsx`. All components (including the top announcement bar in `Navigation.tsx`, `Coach.tsx`, and `Home.tsx`) consume this single source of truth so they always remain 100% synchronized.
* **Clear Conversion Paths:** Every page (Apply, Hire, Learn, Certification) must have a singular, frictionless call to action.
* **Micro-Narratives & Attribution:** Elevate our coaches and athletes. Whenever possible, display names, credentials, and portfolios for coaches, staff, and featured athletes.

## Metadata & Content Conventions
* **Educational Taxonomy:** Group stats, library resources, and curriculum logically by discipline, difficulty level, and progression stage.
* **Structural Integrity:** Ensure that FAQs, Testimonials, and Project showcases are strictly categorized and easy to filter.

## Design & UI Guidelines
* **Input Focus Zoom Prevention:** Never use font sizes smaller than 16px (e.g., `text-sm`, `text-[12px]`) on `<input>`, `<textarea>`, or `<select>` elements. iOS Safari automatically zooms out/in on any form element with a font size under 16px, which severely breaks layouts. Always force inputs to be at least `text-[16px]` or `text-base`.
* **Aesthetic:** Minimalist, high-fidelity design. Professional, authoritative, and clean. Complexity happens by default; simplicity happens by design.
* **Visual Integration:** Visuals break up text and reinforce the core points. They do not exist just to decorate.
* **Media Proof:** Place a heavy, uncompromising emphasis on high-quality imagery and videos of actual world-class performers and coaches.
* **Typography & Theming (Single Source of Truth):** Never hardcode font families on individual components. All fonts must be defined as variables (`--font-display`, `--font-sans`) in `src/index.css`. Components must only reference their structural role via Tailwind classes (e.g., `font-display`, `font-sans`). Maintain refined contrast, purposeful outlines, and clear hierarchical highlights.
* **Tri-App Accent Mapping (`SPEED-039` / `SPEED-052`) & Dual-Theme Chrome:** Preserve HQ's Monochrome Obsidian/Platinum primary chrome (`#030303` / `#09090b` dark, `#FAFAFA` / `#FFFFFF` light) with Warm Amber (`#f59e0b` / `#fbbf24`) reserved strictly as the `/coach` mentorship conversion accent. Cross-app discipline and switcher accents follow Section 3 of `/APEX_ECOSYSTEM.md`: **Speed / Apex Speed Run** = Flame Orange (`#f4792f`; dark highlight `#f99b52`, light accessible `#d65317`), **Skill / Apex Skill Run** = Electric Blue (`#3b82f6`; dark highlight `#60a5fa`, light accessible `#1d4ed8`), **Free / Apex Free Run** = Electric Violet (`#a855f7`; dark highlight `#c084fc`, light accessible `#7e22ce`), and **APW / HQ** = Monochrome Obsidian/Platinum.
* **States & Loading:** Never flash blank screens or raw, unstyled data. Always default to loading states (Skeletons) during data fetch cycles and use polished empty states for null results so the UI never feels broken.
* **UI Complexity Control:** Keep buttons, toggles, and atomic UI components simple. Avoid heavy nesting, excessive absolute layers, or heavy blurring (`backdrop-blur`) inside repeated UI elements, which can cause freezing, lagging, and glitching on mobile rendering engines.

## Technical & Architecture Principles
* **Mobile-First Reality:** Always design layouts starting from mobile touch screens. Desktop serves as a widescreen expansion of this, not the baseline.
* **Component Taxonomy:** Respect the rigid folder structure:
  * `/src/pages`: Root route components.
  * `/src/components/sections`: Large, modular page blocks (e.g., `NewHeroSection`, `LibrarySection`).
  * `/src/components`: Reusable, atomic UI elements.
  * `/src/contexts`: React context providers.
  * `/src/data`: Static mock or localized app data.
* **Data Flow & State:** Rely aggressively on simple React principles. Use `AppContext` for global UI state and keep local state scoped to its component. Avoid creating temporary local state for anything that affects the global interface.

## Apex Ecosystem & Cross-App Sync Protocol
**APEX MOVEMENT / HQ** is the parent anchor repo of the four sister apps in the Apex Ecosystem. Keep brand feel, UI ergonomics, performance standards, and bug fixes converging upward across all four repos while strictly preserving each app's domain boundaries.

* **The 4 Public Sister Repositories & Ledger ID Prefixes:**
  * `SKILL` — **Apex Skill Run** (`https://github.com/ryanmford/apexskillrun`)
  * `SPEED` — **Apex Speed Run** (`https://github.com/ryanmford/apexspeedrun`)
  * `APW` — **Apex Parkour World** (`https://github.com/ryanmford/apexparkourworld`)
  * `HQ` — **Apex Movement CO** (`https://github.com/ryanmford/APEX-MOVEMENT-CO`) — *This repo*
* **Shared Ecosystem Constitution (Hosted Here):**
  * `/APEX_ECOSYSTEM.md` (`https://raw.githubusercontent.com/ryanmford/APEX-MOVEMENT-CO/main/APEX_ECOSYSTEM.md`)
* **How to Read Sister Repos (Fast, Zero Rate-Limit, Zero Stale Cache):**
  * Resolve live `main` commit SHAs via `git ls-remote --heads https://github.com/ryanmford/<repo>.git`, then fetch exact files from `https://raw.githubusercontent.com/ryanmford/<repo>/<SHA>/<path>`.
  * For deep commit-history audits (catching unlogged fixes), use a shallow `git clone --depth 15` into `/tmp`.
  * **Never** rely on `search_web` for code parity and avoid heavy `api.github.com` loops (60 req/hr unauthenticated cap).
* **Trigger 1 — On-Demand Audit (`"apex sync check"` / `"cross-reference apex"`) or Before Major Shared-Primitive Refactors:**
  * Fetch `UPGRADES.md` from the 3 sister repos.
  * Compare sister upgrade IDs (`SKILL-###`, `SPEED-###`, `APW-###`) against local `/UPGRADES.md` (`## Synced / Skipped From Sister Apps`).
  * Report unported items prioritized by impact (bugs/perf > UX ergonomics > visual polish). Fetch only the exact source files listed for approved items.
* **Trigger 2 — Port-and-Elevate (Never Blindly Overwrite):**
  * Diff incoming sister code against local files so local fixes and domain rules are never regressed.
  * Never leak another app's domain terminology, scoring math, or heavy league infrastructure into this repo.
  * If you improve a ported pattern further here, log a new `HQ-###` entry noting it is a v2 back-port for sister apps.
  * Mark intentionally non-applicable sister items as `[N/A]` with a brief reason in local `/UPGRADES.md` so they are never re-suggested.
* **Trigger 3 — Auto-Log Transferable Wins on Ship:**
  * Whenever you complete a transferable bug fix, performance win, UX upgrade, or shared-component improvement in this repo, append a concise entry (`HQ-###`) to `/UPGRADES.md` before finishing the turn so hitting Publish immediately exposes it to all sister apps.