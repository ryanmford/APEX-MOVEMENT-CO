import fs from 'node:fs/promises';
import path from 'node:path';
import type { EcosystemStatsSnapshot } from '../src/types';
import { mergeEcosystemStats } from '../src/lib/apex-utils';

const STATS_FILE = path.resolve(process.cwd(), 'src/data/ecosystem-stats.json');

const SOURCES = {
  apw: 'https://ryanmford.github.io/apexparkourworld/snapshot-directory.json',
  speed: 'https://apexspeedrun.com/snapshot-directory.json',
  skill: 'https://apexskillrun.com/snapshot-directory.json',
} as const;

async function fetchJsonSafe(
  url: string,
  retries = 2,
): Promise<Record<string, unknown> | null> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(5000),
      });
      if (response.ok) {
        const parsed = (await response.json()) as unknown;
        if (parsed && typeof parsed === 'object') {
          return parsed as Record<string, unknown>;
        }
      }
    } catch {
      // Retry transient network timeouts cleanly
    }
    if (attempt < retries) {
      await new Promise((resolve) => setTimeout(resolve, 800 * (attempt + 1)));
    }
  }
  return null;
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

  const { next, updatedCount, rejectedApps } = mergeEcosystemStats(
    current,
    {
      apw: getKpiRecord(apwPayload),
      speed: getKpiRecord(speedPayload),
      skill: getKpiRecord(skillPayload),
    },
    { allowDrop: process.env.ALLOW_STATS_DROP === '1' },
  );

  if (rejectedApps.length > 0) {
    console.warn(
      `[sync-stats] Rejected degraded upstream metrics (>50% drop or <=0) for: ${rejectedApps.join(', ')}. Preserved committed values.`,
    );
  }

  if (updatedCount > 0) {
    await fs.writeFile(STATS_FILE, `${JSON.stringify(next, null, 2)}\n`, 'utf-8');
    console.log(
      `[sync-stats] Updated ${updatedCount}/3 sister snapshots (APW: ${next.apw.players} players / ${next.apw.spots} spots / ${next.apw.coaches} coaches, Speed: ${next.speed.courses} courses / ${next.speed.runs} runs, Skill: ${next.skill.challenges} challenges / ${next.skill.sends} sends).`,
    );
  } else {
    console.log('[sync-stats] Sister endpoints unreachable or degraded; preserved existing static snapshot.');
  }
}

run().catch((err) => {
  console.warn('[sync-stats] Non-fatal sync warning:', err instanceof Error ? err.message : err);
});
