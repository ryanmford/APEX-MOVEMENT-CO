# APEX ECOSYSTEM — Shared Constitution

Canonical cross-app standards for the 4 Apex web apps. App-specific rules live in each repo's `AGENTS.md`; transferable upgrades live in each repo's `UPGRADES.md`.

## 1. The 4 Apps & Hard Boundaries (Never Cross-Contaminate)
| Prefix | Repo | Domain & Ownership | Must Never Leak Out |
| :--- | :--- | :--- | :--- |
| `SKILL` | `ryanmford/apexskillrun` | Skill parkour league: **Challenges**, **Sends**, `LVL 1–100` (5-tier scale), Setters, Spots/Map | Skill-specific 5-tier rating math, setter badges, Challenge/Send terminology |
| `SPEED` | `ryanmford/apexspeedrun` | Speed parkour league: timed Courses, Runs, Athletes, Locomotive Quotient (LQ), Shunt Test / Cap Stones | Speed-specific timing/LQ/shunt/capstone scoring math |
| `APW` | `ryanmford/apexparkourworld` | Unified career progression ledger for Players (Belts `0–100+` across Speed/Skill/Style + Foundations) & Coaches (`0–400` certs) | Belt progression math, coach 4-track scoring, lowercase search placeholder rule |
| `HQ` | `ryanmford/APEX-MOVEMENT-CO` | Parent brand hub: APEX Method education (Learn, Library), Certification, Hiring/Projects | Static `CONFIG.cohort` marketing/application flows |

## 2. Shared Brand Voice
* Direct. Declarative. Minimalist. Treat the user as smart.
* Short sentences and paragraphs (1–3 sentences max). Clear contrasts. Zero jargon, clichés, or hustle-culture marketing fluff.
* Professional authority ("Professional Boredom" / "Professional Excellence")—never rebellious skater/punk tropes.

## 3. Shared Visual & Accent System
* **Tri-App Accent Mapping:**
  * **Speed / Apex Speed Run:** Electric Blue (`#3b82f6`)
  * **Skill / Apex Skill Run:** Electric Violet (`#a855f7`)
  * **Style:** Orange (`#f97316`)
  * **APW / HQ Primary Chrome:** Monochrome Obsidian/Platinum (`#030303` / `#09090b` dark, `#FFFFFF` / `#FAFAFA` light)
* **Dual-Theme Discipline:** Support both Dark and Light modes cleanly (no hardcoded dark-only surfaces outside full-bleed media overlays).
* **Typography:** Display (`font-display`) for headings/labels, Sans (`font-sans`) for body, Mono (`font-mono tabular-nums`) for all numbers, ranks, times, dates, and metrics.

## 4. Shared Mobile, Performance & Reliability Standards
* **Low-Lift Engineering Doctrine:** Favor flat precomputed arrays, cached snapshots, static configs, and direct external links over unnecessary backend complexity.
* **Mobile-First Ergonomics:** Thumb-reachable bottom controls (`*NavDock`, `*BottomSheet`, `*BaseModal`) and `>= 44px` touch targets.
* **iOS Safari Zoom Prevention:** Never use font sizes `< 16px` (`text-base` / `text-[16px]`) on `<input>`, `<textarea>`, or `<select>`.
* **List Rendering:** No heavy `backdrop-blur` or stacked GPU effects inside repeated/virtualized list rows.
* **Zero Raw Flashes:** Always render `Skeletons` during fetches and polished `*EmptyState` components for empty/filtered views.