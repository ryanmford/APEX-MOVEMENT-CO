import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import {
  buildSisterAppUrl,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  buildEcosystemItemListJsonLd,
  buildCourseJsonLd,
  buildFaqPageJsonLd,
  ROUTES_SEO,
  SITE_ORIGIN,
  CANONICAL_SAME_AS,
} from '../apex-utils';
import { renderHqOgPng, OG_WIDTH, OG_HEIGHT } from '../hq-og';
import {
  CONFIG,
  ECOSYSTEM_APPS,
  ECOSYSTEM_PATHWAY,
  ECOSYSTEM_STATS,
  HERO_CLIPS,
  INQUIRY_CHANNELS,
  PORTFOLIO_APPS,
  PORTFOLIO_CORE,
} from '../../data';
import { COACH_ALUMNI, ASSISTANT_COACHES, PROGRAM_MODULES, COACH_FAQS } from '../../data/coach';

describe('buildSisterAppUrl', () => {
  it('appends theme query param cleanly to bare URLs', () => {
    expect(buildSisterAppUrl('https://apexspeedrun.com/', { theme: 'dark' })).toBe(
      'https://apexspeedrun.com?theme=dark',
    );
    expect(buildSisterAppUrl('https://apexskillrun.com', { theme: 'light' })).toBe(
      'https://apexskillrun.com?theme=light',
    );
  });

  it('joins subpath and preserves existing query strings', () => {
    expect(
      buildSisterAppUrl('https://apexspeedrun.com/', { path: '/players/ryan', theme: 'dark' }),
    ).toBe('https://apexspeedrun.com/players/ryan?theme=dark');
    expect(
      buildSisterAppUrl('https://apexspeedrun.com?ref=hq', { theme: 'light' }),
    ).toBe('https://apexspeedrun.com?ref=hq&theme=light');
  });
});

describe('ROUTES_SEO, structured data & OG cards', () => {
  it('defines distinct 1200x630 OG metadata per route and noindex on 404', () => {
    expect(ROUTES_SEO.home.canonicalUrl).toBe(`${SITE_ORIGIN}/`);
    expect(ROUTES_SEO.coach.canonicalUrl).toBe(`${SITE_ORIGIN}/coach`);
    expect(ROUTES_SEO.home.fullTitle).not.toBe(ROUTES_SEO.coach.fullTitle);
    expect(ROUTES_SEO.home.description).not.toBe(ROUTES_SEO.coach.description);
    expect(ROUTES_SEO.home.imageWidth).toBe(OG_WIDTH);
    expect(ROUTES_SEO.home.imageHeight).toBe(OG_HEIGHT);
    expect(ROUTES_SEO.coach.imageWidth).toBe(OG_WIDTH);
    expect(ROUTES_SEO.coach.imageHeight).toBe(OG_HEIGHT);
    expect(ROUTES_SEO.home.image).toBe(`${SITE_ORIGIN}/og-home.png`);
    expect(ROUTES_SEO.coach.image).toBe(`${SITE_ORIGIN}/og-coach.png`);
    expect(ROUTES_SEO.notFound.robots).toBe('noindex, follow');
    expect(CANONICAL_SAME_AS.length).toBeGreaterThanOrEqual(5);
  });

  it('renders valid 1200x630 PNG buffers for home and coach OG cards', () => {
    const homePng = renderHqOgPng('home', ECOSYSTEM_STATS, CONFIG.cohort.nextCohort);
    const coachPng = renderHqOgPng('coach', ECOSYSTEM_STATS, CONFIG.cohort.nextCohort);

    // PNG signature bytes: 89 50 4E 47 0D 0A 1A 0A
    expect(homePng.subarray(0, 8)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    expect(coachPng.subarray(0, 8)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    expect(homePng.readUInt32BE(16)).toBe(OG_WIDTH);
    expect(homePng.readUInt32BE(20)).toBe(OG_HEIGHT);
    expect(coachPng.readUInt32BE(16)).toBe(OG_WIDTH);
    expect(coachPng.readUInt32BE(20)).toBe(OG_HEIGHT);
  });

  it('builds valid Organization, WebSite, ItemList, Course, and FAQPage JSON-LD', () => {
    const org = buildOrganizationJsonLd(CANONICAL_SAME_AS);
    const site = buildWebSiteJsonLd();
    const list = buildEcosystemItemListJsonLd();
    const course = buildCourseJsonLd(ROUTES_SEO.coach.description, ROUTES_SEO.coach.canonicalUrl);
    const faq = buildFaqPageJsonLd(COACH_FAQS);

    expect(org['@type']).toBe('Organization');
    expect(site['@type']).toBe('WebSite');
    expect(list['@type']).toBe('ItemList');
    expect(list.itemListElement.length).toBeGreaterThanOrEqual(5);
    expect(course['@type']).toBe('Course');
    expect(faq['@type']).toBe('FAQPage');
    expect(faq.mainEntity).toHaveLength(COACH_FAQS.length);
  });
});

describe('CONFIG, Ecosystem parity & APW-009 terminology discipline', () => {
  it('keeps CONFIG.cohort strings synchronized with cohort fields', () => {
    expect(CONFIG.cohort.bannerFull).toContain(CONFIG.cohort.nextCohort);
    expect(CONFIG.cohort.bannerMedium).toContain(CONFIG.cohort.nextCohort);
    expect(CONFIG.cohort.bannerShort).toContain(CONFIG.cohort.nextCohort);
    expect(CONFIG.cohort.description).toContain(CONFIG.cohort.nextCohort);
    expect(CONFIG.cohort.description).toContain(CONFIG.cohort.fullDate);
  });

  it('includes all 4 Apex Ecosystem apps symmetrically with deep links and pathway steps', () => {
    const ids = ECOSYSTEM_APPS.map((a) => a.id);
    expect(ids).toEqual(['hq', 'apw', 'speed', 'skill']);
    expect(ECOSYSTEM_APPS.filter((a) => a.isCurrent)).toHaveLength(1);
    expect(PORTFOLIO_APPS).toHaveLength(3);
    expect(PORTFOLIO_CORE).toHaveLength(3);
    expect(ECOSYSTEM_PATHWAY).toHaveLength(4);
    expect(INQUIRY_CHANNELS.length).toBeGreaterThanOrEqual(4);

    for (const app of PORTFOLIO_APPS) {
      expect(app.deepLinks && app.deepLinks.length).toBeGreaterThanOrEqual(3);
      expect(app.statsLine).toBeTruthy();
    }
  });

  it('enforces APW-009 Level-Up System terminology (zero legacy belt references)', () => {
    const constitution = fs.readFileSync(path.resolve(process.cwd(), 'APEX_ECOSYSTEM.md'), 'utf-8');
    const dataSource = fs.readFileSync(path.resolve(process.cwd(), 'src/data/index.tsx'), 'utf-8');
    expect(constitution).not.toMatch(/\bbelts?\b/i);
    expect(dataSource).not.toMatch(/\bbelts?\b/i);
    expect(constitution).toContain('Level-Up System');
    expect(dataSource).toContain('Level-Up System');
  });

  it('has valid positive numeric fields in build-time ecosystem-stats.json', () => {
    expect(ECOSYSTEM_STATS.apw.players).toBeGreaterThan(0);
    expect(ECOSYSTEM_STATS.apw.spots).toBeGreaterThan(0);
    expect(ECOSYSTEM_STATS.speed.courses).toBeGreaterThan(0);
    expect(ECOSYSTEM_STATS.skill.challenges).toBeGreaterThan(0);
  });
});

describe('Coach static data & public asset hygiene', () => {
  it('keeps alumni URLs aligned with platform labels', () => {
    expect(COACH_ALUMNI.length).toBe(32);
    for (const alum of COACH_ALUMNI) {
      expect(alum.url).toMatch(/^https:\/\//);
      if (alum.metric.toLowerCase().includes('youtube')) {
        expect(alum.url).toContain('youtube.com');
      }
      if (alum.metric.toLowerCase().includes('instagram')) {
        expect(alum.url).toContain('instagram.com');
      }
    }
  });

  it('has complete staff, 6 curriculum modules, FAQs, and optimized WebP local images', () => {
    expect(ASSISTANT_COACHES).toHaveLength(3);
    expect(PROGRAM_MODULES.filter((m) => m.track === 'coaching')).toHaveLength(3);
    expect(PROGRAM_MODULES.filter((m) => m.track === 'business')).toHaveLength(3);
    expect(COACH_FAQS.length).toBeGreaterThanOrEqual(10);

    const publicDir = path.resolve(process.cwd(), 'public');
    for (const coach of ASSISTANT_COACHES) {
      expect(coach.image).toMatch(/^\/[a-z0-9-]+\.webp$/);
      const assetPath = path.join(publicDir, coach.image.replace(/^\/+/, ''));
      expect(fs.existsSync(assetPath)).toBe(true);
    }
    expect(fs.existsSync(path.join(publicDir, 'ryanford.webp'))).toBe(true);

    expect(HERO_CLIPS).toHaveLength(3);
    for (const clip of HERO_CLIPS) {
      expect(clip.mp4).toMatch(/^\/media\/apex-hero-\d+\.mp4$/);
      expect(clip.poster).toMatch(/^\/media\/apex-hero-\d+\.webp$/);
      expect(clip.fallbackGif).toMatch(/^https:\/\/assets\.skool\.com\/.+\.gif$/);
      expect(fs.existsSync(path.join(publicDir, clip.poster.replace(/^\/+/, '')))).toBe(true);
    }

    const gitignore = fs.readFileSync(path.resolve(process.cwd(), '.gitignore'), 'utf-8');
    expect(gitignore).toContain('public/assets/aistudio/');
    if (process.env.CI) {
      expect(fs.existsSync(path.join(publicDir, 'assets', 'aistudio'))).toBe(false);
    }
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      expect(fs.existsSync(path.join(distDir, 'assets', 'aistudio'))).toBe(false);
    }
  });
});
