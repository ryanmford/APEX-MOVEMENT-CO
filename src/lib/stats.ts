import type { EcosystemStatsSnapshot } from '../types';

export const MISSION_TARGETS = {
  countries: 100,
  players: 1000,
  spots: 1000,
  clips: 10000,
} as const;

export function formatSyncDate(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function positiveNonZeroInt(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? Math.round(value)
    : fallback;
}

function firstPositiveInt(candidates: unknown[], fallback: number): number {
  for (const candidate of candidates) {
    if (typeof candidate === 'number' && Number.isFinite(candidate) && candidate > 0) {
      return Math.round(candidate);
    }
  }
  return fallback;
}

export function isDegradedMetricSet(
  prev: Record<string, number>,
  next: Record<string, number>,
  keys: string[],
  maxDropRatio = 0.5,
): boolean {
  for (const key of keys) {
    const prevVal = prev[key];
    const nextVal = next[key];
    if (!Number.isFinite(nextVal) || nextVal <= 0) {
      return true;
    }
    if (prevVal > 0 && nextVal < prevVal * (1 - maxDropRatio)) {
      return true;
    }
  }
  return false;
}

export function mergeEcosystemStats(
  current: EcosystemStatsSnapshot,
  payloads: {
    apw?: Record<string, unknown> | null;
    speed?: Record<string, unknown> | null;
    skill?: Record<string, unknown> | null;
  },
  options?: { allowDrop?: boolean; nowIso?: string },
): {
  next: EcosystemStatsSnapshot;
  updatedCount: number;
  rejectedApps: string[];
} {
  const allowDrop = Boolean(options?.allowDrop);
  const rejectedApps: string[] = [];
  let updatedCount = 0;

  const next: EcosystemStatsSnapshot = {
    syncedAt: current.syncedAt,
    apw: { ...current.apw },
    speed: { ...current.speed },
    skill: { ...current.skill },
  };

  if (payloads.apw) {
    const candidate = {
      players: positiveNonZeroInt(payloads.apw.totalPlayers, 0),
      coaches: positiveNonZeroInt(payloads.apw.totalCoaches, current.apw.coaches),
      setters: positiveNonZeroInt(payloads.apw.totalSetters, current.apw.setters),
      spots: positiveNonZeroInt(payloads.apw.totalSpots, 0),
      clips: firstPositiveInt([payloads.apw.totalClips, payloads.apw.totalRuns], 0),
      countries: positiveNonZeroInt(payloads.apw.totalCountries, 0),
      cities: positiveNonZeroInt(payloads.apw.totalCities, current.apw.cities),
    };
    if (
      !allowDrop &&
      isDegradedMetricSet(current.apw, candidate, ['players', 'spots', 'clips', 'countries'])
    ) {
      rejectedApps.push('apw');
    } else {
      next.apw = candidate;
      updatedCount += 1;
    }
  }

  if (payloads.speed) {
    const candidate = {
      players: positiveNonZeroInt(payloads.speed.players, 0),
      courses: positiveNonZeroInt(payloads.speed.courses, 0),
      runs: positiveNonZeroInt(payloads.speed.runs, 0),
      countries: positiveNonZeroInt(payloads.speed.countries, 0),
      cities: positiveNonZeroInt(payloads.speed.cities, current.speed.cities),
    };
    if (
      !allowDrop &&
      isDegradedMetricSet(current.speed, candidate, ['players', 'courses', 'runs', 'countries'])
    ) {
      rejectedApps.push('speed');
    } else {
      next.speed = candidate;
      updatedCount += 1;
    }
  }

  if (payloads.skill) {
    const candidate = {
      players: firstPositiveInt([payloads.skill.players, payloads.skill.totalAthletes], 0),
      challenges: firstPositiveInt([payloads.skill.challenges, payloads.skill.totalSkills], 0),
      sends: firstPositiveInt([payloads.skill.sends, payloads.skill.totalRuns], 0),
      countries: firstPositiveInt([payloads.skill.countries, payloads.skill.totalCountries], 0),
      cities: positiveNonZeroInt(payloads.skill.cities, current.skill.cities),
    };
    if (
      !allowDrop &&
      isDegradedMetricSet(current.skill, candidate, ['players', 'challenges', 'sends', 'countries'])
    ) {
      rejectedApps.push('skill');
    } else {
      next.skill = candidate;
      updatedCount += 1;
    }
  }

  if (updatedCount > 0) {
    next.syncedAt = options?.nowIso ?? new Date().toISOString();
  }

  return { next, updatedCount, rejectedApps };
}
