import fs from 'node:fs/promises';
import path from 'node:path';
import type { EcosystemStatsSnapshot } from '../src/types';

const STATS_FILE = path.resolve(process.cwd(), 'src/data/ecosystem-stats.json');

const SOURCES = {
  apw: 'https://ryanmford.github.io/apexparkourworld/snapshot-directory.json',
  speed: 'https://apexspeedrun.com/snapshot-directory.json',
  skill: 'https://apexskillrun.com/snapshot-directory.json',
} as const;

function positiveInt(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? Math.round(value)
    : fallback;
}

async function fetchJsonSafe(url: string): Promise<Record<string, unknown> | null> {
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const parsed = (await response.json()) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function getKpiRecord(payload: Record<string, unknown> | null): Record<string, unknown> | null {
  if (!payload) return null;
  const kpi = payload.kpiStats;
  return kpi && typeof kpi === 'object' ? (kpi as Record<string, unknown>) : null;
}

async function run() {
  const rawExisting = await fs.readFile(STATS_FILE, 'utf-8');
  const current = JSON.parse(rawExisting) as EcosystemStatsSnapshot;

  if (process.env.SKIP_ECOSYSTEM_SYNC === '1') {
    console.log('[sync-stats] Skipped (SKIP_ECOSYSTEM_SYNC=1); keeping committed snapshot.');
    return;
  }

  const [apwPayload, speedPayload, skillPayload] = await Promise.all([
    fetchJsonSafe(SOURCES.apw),
    fetchJsonSafe(SOURCES.speed),
    fetchJsonSafe(SOURCES.skill),
  ]);

  const apwKpi = getKpiRecord(apwPayload);
  const speedKpi = getKpiRecord(speedPayload);
  const skillKpi = getKpiRecord(skillPayload);

  let updatedCount = 0;
  const next: EcosystemStatsSnapshot = {
    syncedAt: current.syncedAt,
    apw: { ...current.apw },
    speed: { ...current.speed },
    skill: { ...current.skill },
  };

  if (apwKpi) {
    next.apw = {
      players: positiveInt(apwKpi.totalPlayers, current.apw.players),
      coaches: positiveInt(apwKpi.totalCoaches, current.apw.coaches),
      setters: positiveInt(apwKpi.totalSetters, current.apw.setters),
      spots: positiveInt(apwKpi.totalSpots, current.apw.spots),
      clips: positiveInt(apwKpi.totalClips, current.apw.clips),
      countries: positiveInt(apwKpi.totalCountries, current.apw.countries),
      cities: positiveInt(apwKpi.totalCities, current.apw.cities),
    };
    updatedCount += 1;
  }

  if (speedKpi) {
    next.speed = {
      players: positiveInt(speedKpi.players, current.speed.players),
      courses: positiveInt(speedKpi.courses, current.speed.courses),
      runs: positiveInt(speedKpi.runs, current.speed.runs),
      countries: positiveInt(speedKpi.countries, current.speed.countries),
      cities: positiveInt(speedKpi.cities, current.speed.cities),
    };
    updatedCount += 1;
  }

  if (skillKpi) {
    next.skill = {
      players: positiveInt(skillKpi.players, current.skill.players),
      challenges: positiveInt(skillKpi.challenges, current.skill.challenges),
      sends: positiveInt(skillKpi.sends, current.skill.sends),
      countries: positiveInt(skillKpi.countries, current.skill.countries),
      cities: positiveInt(skillKpi.cities, current.skill.cities),
    };
    updatedCount += 1;
  }

  if (updatedCount > 0) {
    next.syncedAt = new Date().toISOString();
    await fs.writeFile(STATS_FILE, `${JSON.stringify(next, null, 2)}\n`, 'utf-8');
    console.log(
      `[sync-stats] Updated ${updatedCount}/3 sister snapshots (APW: ${next.apw.players} players / ${next.apw.spots} spots, Speed: ${next.speed.courses} courses / ${next.speed.runs} runs, Skill: ${next.skill.challenges} challenges / ${next.skill.sends} sends).`,
    );
  } else {
    console.log('[sync-stats] Sister endpoints unreachable; preserved existing static snapshot.');
  }
}

run().catch((err) => {
  console.warn('[sync-stats] Non-fatal sync warning:', err instanceof Error ? err.message : err);
});
