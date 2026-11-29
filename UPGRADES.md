# APEX HQ — Transferable Upgrades Ledger

Tracks **transferable** UI, UX, performance, accessibility, and design-system upgrades built in **APEX MOVEMENT / HQ** (`HQ-###`) so sister Apex repos (`apexskillrun`, `apexspeedrun`, `apexparkourworld`) can inspect, port, and improve upon them.

Keep entries concise (4–6 lines). Do **not** log HQ-only marketing copy or cohort date updates here.

---

## Shipped Here (Available for Sister Apps)

### [HQ-002] 2026-11-28 — Shared Ecosystem Constitution Anchor & Sync Ledger
* **Files:** `APEX_ECOSYSTEM.md`, `AGENTS.md`, `UPGRADES.md`
* **Change:** Hosted canonical `APEX_ECOSYSTEM.md` plus per-repo `UPGRADES.md` ledger and SHA-pinned raw GitHub fetch rules.
* **Applies To:** `apexskillrun`, `apexspeedrun`, `apexparkourworld`

### [HQ-001] 2026-11-28 — Single-Source CSS Typography Variables & Static Config Discipline
* **Files:** `src/index.css`, `src/data/index.tsx`, `src/hooks/useScroll.ts`
* **Change:** Enforced zero hardcoded component font families via `--font-display`/`--font-sans` CSS variables and centralized dynamic promo/banner state in `CONFIG`.
* **Applies To:** `apexskillrun`, `apexspeedrun`, `apexparkourworld`

---

## Synced / Skipped From Sister Apps

Track foreign IDs (`SKILL-###`, `SPEED-###`, `APW-###`) here once ported (`[x]`) or intentionally skipped (`[N/A]`).

- [x] `SKILL-004` (2026-11-28) — Cross-app sync protocol installed
- [N/A] `SKILL-003` (2026-11-28) — Heavy league leaderboard tab transitions not used on static HQ site
- [N/A] `SKILL-005` (2026-11-28) — League PWA/offline modal shell not needed on HQ marketing/education site