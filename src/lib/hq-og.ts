import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import type { EcosystemStatsSnapshot } from '../types';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const BUNDLED_FONT_FILES = [
  path.resolve(process.cwd(), 'assets/fonts/SpaceGrotesk-Bold.ttf'),
  path.resolve(process.cwd(), 'assets/fonts/JetBrainsMono-Bold.ttf'),
  path.resolve(process.cwd(), 'assets/fonts/JetBrainsMono-SemiBold.ttf'),
].filter((filePath) => {
  try {
    return fs.existsSync(filePath);
  } catch {
    return false;
  }
});

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatNum(value: number): string {
  return value.toLocaleString('en-US');
}

export function buildHqOgSvg(
  route: 'home' | 'coach',
  stats: EcosystemStatsSnapshot,
  nextCohort: string,
): string {
  const isCoach = route === 'coach';
  const kicker = isCoach
    ? `APEX METHOD MENTORSHIP · 3-MONTH COHORT · ${nextCohort.toUpperCase()}`
    : 'DENVER, CO · EST. 2009 · GLOBAL PARKOUR ECOSYSTEM';
  const line1 = isCoach ? 'Turn parkour craft into' : 'Move better in';
  const line2 = isCoach ? 'scalable coaching systems.' : 'the real world.';
  const subtitle = isCoach
    ? 'USPK-accredited L1/L2 certifications, client acquisition, and delivery.'
    : 'Coaching collective, accredited mentorship, and open progression apps.';

  const maxCountries = Math.max(stats.apw.countries, stats.speed.countries, stats.skill.countries);
  const footerCells = isCoach
    ? [
        { value: '350+', label: 'CERTIFIED ALUMNI', accent: '#f59e0b' },
        { value: 'L1 / L2', label: 'USPK ACCREDITED', accent: '#fafafa' },
        { value: '3 MO', label: 'LIVE MENTORSHIP', accent: '#3b82f6' },
        { value: '25+', label: 'CHAMPIONS COACHED', accent: '#a855f7' },
      ]
    : [
        { value: formatNum(stats.apw.spots), label: 'MAPPED SPOTS', accent: '#fafafa' },
        { value: formatNum(stats.speed.courses), label: 'SPEED COURSES', accent: '#3b82f6' },
        { value: formatNum(stats.skill.challenges), label: 'SKILL CHALLENGES', accent: '#a855f7' },
        { value: `${maxCountries}+`, label: 'COUNTRIES ACTIVE', accent: '#f97316' },
      ];

  const gridLines: string[] = [];
  for (let x = 60; x < OG_WIDTH; x += 60) {
    gridLines.push(
      `<line x1="${x}" y1="0" x2="${x}" y2="${OG_HEIGHT}" stroke="#ffffff" stroke-opacity="0.045" stroke-width="1" />`,
    );
  }
  for (let y = 60; y < OG_HEIGHT; y += 60) {
    gridLines.push(
      `<line x1="0" y1="${y}" x2="${OG_WIDTH}" y2="${y}" stroke="#ffffff" stroke-opacity="0.045" stroke-width="1" />`,
    );
  }

  const metricNodes = footerCells
    .map((cell, idx) => {
      const x = 80 + idx * 265;
      return `
        <g transform="translate(${x}, 472)">
          <rect x="0" y="0" width="24" height="3" rx="1.5" fill="${cell.accent}" />
          <text x="0" y="42" fill="#fafafa" font-family="'JetBrains Mono', monospace" font-size="30" font-weight="700">${escapeXml(cell.value)}</text>
          <text x="0" y="68" fill="#a1a1aa" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="600" letter-spacing="1.6">${escapeXml(cell.label)}</text>
        </g>
      `;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}" viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}">
  <defs>
    <radialGradient id="glow" cx="25%" cy="22%" r="70%">
      <stop offset="0%" stop-color="${isCoach ? '#f59e0b' : '#3b82f6'}" stop-opacity="0.16" />
      <stop offset="55%" stop-color="${isCoach ? '#a855f7' : '#a855f7'}" stop-opacity="0.06" />
      <stop offset="100%" stop-color="#030303" stop-opacity="0" />
    </radialGradient>
  </defs>

  <rect width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="#030303" />
  <rect width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="url(#glow)" />
  ${gridLines.join('\n  ')}

  <!-- Outer architectural border -->
  <rect x="28" y="28" width="${OG_WIDTH - 56}" height="${OG_HEIGHT - 56}" rx="20" fill="none" stroke="#ffffff" stroke-opacity="0.12" stroke-width="1.5" />

  <!-- Top bar: Brand + Tri-app discipline bars -->
  <g transform="translate(80, 82)">
    <rect x="0" y="-12" width="18" height="3" rx="1.5" fill="#3b82f6" />
    <rect x="24" y="-12" width="18" height="3" rx="1.5" fill="#a855f7" />
    <rect x="48" y="-12" width="18" height="3" rx="1.5" fill="#f97316" />
    <text x="82" y="-5" fill="#fafafa" font-family="'Space Grotesk', sans-serif" font-size="19" font-weight="700" letter-spacing="2.0">APEX MOVEMENT</text>
    <text x="1040" y="-5" text-anchor="end" fill="#71717a" font-family="'JetBrains Mono', monospace" font-size="15" font-weight="600">${isCoach ? 'apexmovement.co/coach' : 'apexmovement.co'}</text>
  </g>

  <line x1="80" y1="112" x2="1120" y2="112" stroke="#ffffff" stroke-opacity="0.1" stroke-width="1" />

  <!-- Kicker -->
  <text x="80" y="168" fill="${isCoach ? '#fbbf24' : '#a1a1aa'}" font-family="'JetBrains Mono', monospace" font-size="14" font-weight="700" letter-spacing="2.2">${escapeXml(kicker)}</text>

  <!-- Main Display Headline -->
  <text x="80" y="254" fill="#fafafa" font-family="'Space Grotesk', sans-serif" font-size="68" font-weight="700" letter-spacing="-2.0">${escapeXml(line1)}</text>
  <text x="80" y="330" fill="${isCoach ? '#fbbf24' : '#fafafa'}" font-family="'Space Grotesk', sans-serif" font-size="68" font-weight="700" letter-spacing="-2.0">${escapeXml(line2)}</text>

  <!-- Subtitle -->
  <text x="80" y="390" fill="#d4d4d8" font-family="'JetBrains Mono', monospace" font-size="19" font-weight="600" letter-spacing="-0.2">${escapeXml(subtitle)}</text>

  <!-- Footer hairline + metrics -->
  <line x1="80" y1="438" x2="1120" y2="438" stroke="#ffffff" stroke-opacity="0.1" stroke-width="1" />
  ${metricNodes}
</svg>`;
}

export function renderHqOgPng(
  route: 'home' | 'coach',
  stats: EcosystemStatsSnapshot,
  nextCohort: string,
): Buffer {
  const svg = buildHqOgSvg(route, stats, nextCohort);
  const hasBundledFonts = BUNDLED_FONT_FILES.length > 0;
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: OG_WIDTH },
    font: {
      fontFiles: hasBundledFonts ? BUNDLED_FONT_FILES : undefined,
      loadSystemFonts: !hasBundledFonts,
      defaultFontFamily: hasBundledFonts ? 'Space Grotesk' : 'DejaVu Sans',
    },
  });
  return Buffer.from(resvg.render().asPng());
}
