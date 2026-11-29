import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import {
  buildSisterAppUrl,
  ROUTES_SEO,
  SITE_ORIGIN,
  CANONICAL_SAME_AS,
} from '../apex-utils';
import { CONFIG, ECOSYSTEM_APPS, PORTFOLIO_APPS, PORTFOLIO_CORE } from '../../data';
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

describe('ROUTES_SEO & CONFIG single source of truth', () => {
  it('defines distinct titles, descriptions, canonical URLs, and OG dimensions per route', () => {
    expect(ROUTES_SEO.home.canonicalUrl).toBe(`${SITE_ORIGIN}/`);
    expect(ROUTES_SEO.coach.canonicalUrl).toBe(`${SITE_ORIGIN}/coach`);
    expect(ROUTES_SEO.home.fullTitle).not.toBe(ROUTES_SEO.coach.fullTitle);
    expect(ROUTES_SEO.home.description).not.toBe(ROUTES_SEO.coach.description);
    expect(ROUTES_SEO.home.imageWidth).toBeGreaterThan(0);
    expect(ROUTES_SEO.home.imageHeight).toBeGreaterThan(0);
    expect(CANONICAL_SAME_AS.length).toBeGreaterThanOrEqual(5);
  });

  it('keeps CONFIG.cohort strings synchronized with cohort fields', () => {
    expect(CONFIG.cohort.bannerFull).toContain(CONFIG.cohort.nextCohort);
    expect(CONFIG.cohort.bannerMedium).toContain(CONFIG.cohort.nextCohort);
    expect(CONFIG.cohort.bannerShort).toContain(CONFIG.cohort.nextCohort);
    expect(CONFIG.cohort.description).toContain(CONFIG.cohort.nextCohort);
    expect(CONFIG.cohort.description).toContain(CONFIG.cohort.fullDate);
  });

  it('includes all 4 Apex Ecosystem apps symmetrically', () => {
    const ids = ECOSYSTEM_APPS.map((a) => a.id);
    expect(ids).toEqual(['hq', 'apw', 'speed', 'skill']);
    expect(ECOSYSTEM_APPS.filter((a) => a.isCurrent)).toHaveLength(1);
    expect(PORTFOLIO_APPS).toHaveLength(3);
    expect(PORTFOLIO_CORE).toHaveLength(3);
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

  it('has complete staff, 6 curriculum modules, FAQs, and valid local images', () => {
    expect(ASSISTANT_COACHES).toHaveLength(3);
    expect(PROGRAM_MODULES.filter((m) => m.track === 'coaching')).toHaveLength(3);
    expect(PROGRAM_MODULES.filter((m) => m.track === 'business')).toHaveLength(3);
    expect(COACH_FAQS.length).toBeGreaterThanOrEqual(10);

    const publicDir = path.resolve(process.cwd(), 'public');
    for (const coach of ASSISTANT_COACHES) {
      const assetPath = path.join(publicDir, coach.image.replace(/^\/+/, ''));
      expect(fs.existsSync(assetPath)).toBe(true);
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
