import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  isGlobalModalType,
  isSaveDataEnabled,
  isSlowConnection,
} from '../apex-utils';
import { getInitialTheme, syncThemeDom, THEME_STORAGE_KEY } from '../theme';
import {
  buildSisterAppUrl,
  buildTrackedUrl,
  captureSessionUtms,
  ECOSYSTEM_URLS,
  extractUtmParams,
  isSisterWebAppUrl,
  isUtmForwardHost,
  shareOrCopyUrl,
  SITE_ORIGIN,
  UTM_FORWARD_HOSTS,
} from '../urls';
import {
  buildCourseJsonLd,
  buildEcosystemItemListJsonLd,
  buildFaqPageJsonLd,
  buildOrganizationJsonLd,
  buildRouteJsonLd,
  buildWebSiteJsonLd,
  CANONICAL_SAME_AS,
  OG_IMAGE_CACHE_BUST,
  ROUTES_SEO,
  STATIC_REDIRECT_ROUTES,
} from '../seo';
import {
  formatSyncDate,
  isDegradedMetricSet,
  mergeEcosystemStats,
  MISSION_TARGETS,
} from '../stats';
import { ACCENT_HEX } from '../tokens';
import { preloadCoachRoute, shouldPreloadCoachOnBoot } from '../route-preload';
import {
  __resetModalStackForTests,
  consumeModalHistorySlotForNavigation,
  hasActiveModal,
  isIOSWebKit,
  subscribeModalStack,
} from '../../hooks/useModalBehavior';
import { shouldPreventNativePageZoom } from '../../hooks/useTouchZoomPolicy';
import { AppShell } from '../../App';
import { stripDocumentJsonLd, syncDocumentJsonLd } from '../../components/SEO';
import Coach from '../../pages/Coach';
import {
  buildHqOgSvg,
  renderHqOgPng,
  OG_WIDTH,
  OG_HEIGHT,
  OG_SAFE_ZONE_MAX_Y,
} from '../hq-og';
import {
  CONFIG,
  COPYRIGHT_YEAR,
  createCohortConfig,
  ECOSYSTEM_APPS,
  ECOSYSTEM_STATS,
  HERO_CLIPS,
  INQUIRY_CHANNELS,
  PORTFOLIO_APPS,
  PORTFOLIO_CORE,
  PORTFOLIO_RESOURCES,
} from '../../data';
import {
  COACH_ALUMNI,
  COACH_LASTMOD,
  COACH_OUTCOME_TRACKS,
  COHORT_COMMITMENT_SPECS,
  ENROLLMENT_STEPS,
  ASSISTANT_COACHES,
  PROGRAM_MODULES,
  COACH_FAQS,
} from '../../data/coach';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('URL routing, UTM attribution, theme resolution & share helpers', () => {
  it('appends theme query param cleanly while preserving subpaths, queries, and hashes', () => {
    expect(buildSisterAppUrl('https://apexspeedrun.com/', { theme: 'dark' })).toBe(
      'https://apexspeedrun.com?theme=dark',
    );
    expect(buildSisterAppUrl('https://apexskillrun.com', { theme: 'light' })).toBe(
      'https://apexskillrun.com?theme=light',
    );
    expect(
      buildSisterAppUrl('https://apexspeedrun.com/', { path: '/players/ryan', theme: 'dark' }),
    ).toBe('https://apexspeedrun.com/players/ryan?theme=dark');
    expect(buildSisterAppUrl('https://apexspeedrun.com?ref=hq', { theme: 'light' })).toBe(
      'https://apexspeedrun.com?ref=hq&theme=light',
    );
    expect(
      buildSisterAppUrl('https://apexmovement.co', { path: '/coach#faq', theme: 'light' }),
    ).toBe('https://apexmovement.co/coach?theme=light#faq');
    expect(buildSisterAppUrl('https://apexspeedrun.com/#map', { theme: 'dark' })).toBe(
      'https://apexspeedrun.com?theme=dark#map',
    );
  });

  it('extracts incoming UTMs and forwards or stamps outbound conversion URLs cleanly', () => {
    const incoming = extractUtmParams(
      '?utm_source=apexspeedrun&utm_medium=promo_footer&utm_campaign=mentorship&theme=dark',
    );
    expect(incoming).toEqual({
      utm_source: 'apexspeedrun',
      utm_medium: 'promo_footer',
      utm_campaign: 'mentorship',
    });

    const forwarded = buildTrackedUrl('https://calendly.com/apexmovement/coach', {
      placement: 'coach_hero',
      campaign: 'coach_mentorship',
      sessionUtms: incoming,
    });
    expect(forwarded).toContain('utm_source=apexspeedrun');
    expect(forwarded).toContain('utm_medium=promo_footer');
    expect(forwarded).toContain('utm_campaign=mentorship');
    expect(forwarded).toContain('utm_content=coach_hero');

    // Direct visits to sister web apps stay clean (?theme= only, no synthetic self-referral UTMs)
    expect(isSisterWebAppUrl('https://apexspeedrun.com/lab')).toBe(true);
    expect(isSisterWebAppUrl('https://www.apexskillrun.com/rankings?mode=hof')).toBe(true);
    expect(isSisterWebAppUrl('https://ryanmford.github.io/apexparkourworld/coaches')).toBe(true);
    expect(isSisterWebAppUrl('https://ryanmford.github.io/unrelated-repo')).toBe(false);
    expect(isSisterWebAppUrl('https://apexdenver.com')).toBe(false);
    expect(isSisterWebAppUrl('https://calendly.com/apexmovement/coach')).toBe(false);

    const directSister = buildTrackedUrl('https://ryanmford.github.io/apexparkourworld', {
      path: '/coaches',
      theme: 'dark',
      placement: 'coach_apw_ledger',
      campaign: 'coach_mentorship',
      sessionUtms: {},
    });
    expect(directSister).toBe('https://ryanmford.github.io/apexparkourworld/coaches?theme=dark');
    expect(directSister).not.toContain('utm_source=');

    const forwardedSister = buildTrackedUrl(ECOSYSTEM_URLS.speedRun, {
      path: '/setters',
      theme: 'dark',
      placement: 'portfolio_chip_speed_setters',
      sessionUtms: { utm_source: 'youtube', utm_medium: 'video', utm_campaign: 'launch' },
    });
    expect(forwardedSister).toContain('theme=dark');
    expect(forwardedSister).toContain('utm_source=youtube');
    expect(forwardedSister).toContain('utm_content=portfolio_chip_speed_setters');

    const directExternal = buildTrackedUrl('https://www.skool.com/parkour', {
      placement: 'hero_skool',
      campaign: 'hq_hub',
      sessionUtms: {},
    });
    expect(directExternal).toContain('utm_source=apexmovement_hq');
    expect(directExternal).toContain('utm_content=hero_skool');

    // mailto: and non-allowlisted social profiles remain untouched
    const mailto = 'mailto:apexmovement@gmail.com?subject=Test';
    expect(buildTrackedUrl(mailto, { placement: 'inquiry', sessionUtms: incoming })).toBe(mailto);
    expect(UTM_FORWARD_HOSTS.has('calendly.com')).toBe(true);
    expect(isUtmForwardHost('https://www.instagram.com/tlynncarpenter')).toBe(false);
    expect(isUtmForwardHost('https://youtube.com/apexmovement')).toBe(false);
    expect(
      buildTrackedUrl('https://www.instagram.com/tlynncarpenter', {
        placement: 'staff_taylor_carpenter',
        sessionUtms: incoming,
      }),
    ).toBe('https://www.instagram.com/tlynncarpenter');
  });

  it('enforces utm_source-anchored non-clobbering sessionStorage UTM merges and rejects orphan partial UTMs', () => {
    const store = new Map<string, string>();
    const mockSessionStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    };
    let currentSearch = '?utm_content=orphan_banner';

    vi.stubGlobal('window', {
      get location() {
        return { search: currentSearch };
      },
      sessionStorage: mockSessionStorage,
    });

    expect(captureSessionUtms()).toEqual({});
    expect(store.size).toBe(0);

    currentSearch = '?utm_source=apexspeedrun&utm_medium=promo_footer&utm_campaign=mentorship';
    expect(captureSessionUtms()).toEqual({
      utm_source: 'apexspeedrun',
      utm_medium: 'promo_footer',
      utm_campaign: 'mentorship',
    });

    currentSearch = '?utm_source=apexspeedrun&utm_content=hero_cta';
    expect(captureSessionUtms()).toEqual({
      utm_source: 'apexspeedrun',
      utm_medium: 'promo_footer',
      utm_campaign: 'mentorship',
      utm_content: 'hero_cta',
    });

    currentSearch = '?utm_source=youtube&utm_medium=video';
    expect(captureSessionUtms()).toEqual({
      utm_source: 'youtube',
      utm_medium: 'video',
    });
  });

  it('resolves theme in priority order (?theme= -> dataset.hqTheme -> localStorage -> OS prefers-color-scheme -> dark)', () => {
    const local = new Map<string, string>();
    let currentSearch = '';
    let osPrefersLight = true;
    let storageBlocked = false;

    const classListSet = new Set<string>(['dark']);
    const docStyle: Record<string, string> = {};
    const docDataset: Record<string, string> = {};
    let metaThemeColor = '#030303';

    vi.stubGlobal('window', {
      get location() {
        return { search: currentSearch };
      },
      localStorage: {
        getItem: (k: string) => {
          if (storageBlocked) throw new Error('SecurityError');
          return local.get(k) ?? null;
        },
        setItem: (k: string, v: string) => {
          if (storageBlocked) throw new Error('SecurityError');
          local.set(k, v);
        },
      },
      matchMedia: (query: string) => ({
        matches: query === '(prefers-color-scheme: light)' ? osPrefersLight : false,
      }),
    });

    vi.stubGlobal('document', {
      documentElement: {
        dataset: docDataset,
        classList: {
          toggle: (cls: string, force?: boolean) => {
            const shouldAdd = force ?? !classListSet.has(cls);
            if (shouldAdd) classListSet.add(cls);
            else classListSet.delete(cls);
          },
          contains: (cls: string) => classListSet.has(cls),
        },
        style: docStyle,
      },
      querySelector: (sel: string) =>
        sel === 'meta[name="theme-color"]'
          ? {
              get content() {
                return metaThemeColor;
              },
              set content(val: string) {
                metaThemeColor = val;
              },
            }
          : null,
    });

    // Cold visit with OS light mode falls back to 'light'
    expect(getInitialTheme()).toBe('light');
    syncThemeDom('light');
    expect(classListSet.has('dark')).toBe(false);
    expect(docStyle.colorScheme).toBe('light');
    expect(docDataset.hqTheme).toBe('light');
    expect(metaThemeColor.toLowerCase()).toBe('#fafafa');

    // Storage-blocked browser after pre-paint stripped ?theme=dark preserves dataset.hqTheme
    storageBlocked = true;
    osPrefersLight = true;
    docDataset.hqTheme = 'dark';
    expect(getInitialTheme()).toBe('dark');

    // Normal storage resumes priority when dataset.hqTheme is absent
    storageBlocked = false;
    delete docDataset.hqTheme;
    osPrefersLight = false;
    expect(getInitialTheme()).toBe('dark');

    osPrefersLight = true;
    local.set(THEME_STORAGE_KEY, 'dark');
    expect(getInitialTheme()).toBe('dark');

    currentSearch = '?theme=light';
    expect(getInitialTheme()).toBe('light');
  });

  it('distinguishes native share, clipboard copy, AbortError, and syncFirst fallback cleanly', async () => {
    const shareMock = vi.fn().mockResolvedValue(undefined);
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', {
      share: shareMock,
      clipboard: { writeText: writeTextMock },
    });

    expect(
      await shareOrCopyUrl({
        title: 'Apex Movement',
        url: 'https://apexmovement.co/?modal=inquiries',
        preferNativeShare: true,
      }),
    ).toBe('shared');
    expect(writeTextMock).not.toHaveBeenCalled();

    expect(
      await shareOrCopyUrl({
        title: 'Apex Movement',
        url: 'https://apexmovement.co/?modal=inquiries',
        preferNativeShare: false,
      }),
    ).toBe('copied');
    expect(writeTextMock).toHaveBeenCalledWith('https://apexmovement.co/?modal=inquiries');

    shareMock.mockRejectedValueOnce(Object.assign(new Error('Cancelled'), { name: 'AbortError' }));
    expect(
      await shareOrCopyUrl({
        title: 'Apex Movement',
        url: 'https://apexmovement.co/?modal=inquiries',
        preferNativeShare: true,
      }),
    ).toBeNull();

    const writeTextSyncTest = vi.fn().mockResolvedValue(undefined);
    const execCommandMock = vi.fn().mockReturnValue(true);
    const fakeTextarea = {
      value: '',
      style: {} as Record<string, string>,
      setAttribute: vi.fn(),
      focus: vi.fn(),
      select: vi.fn(),
      setSelectionRange: vi.fn(),
    };
    vi.stubGlobal('navigator', { clipboard: { writeText: writeTextSyncTest } });
    vi.stubGlobal('document', {
      body: { appendChild: vi.fn(), removeChild: vi.fn() },
      createElement: vi.fn().mockReturnValue(fakeTextarea),
      execCommand: execCommandMock,
    });

    expect(
      await shareOrCopyUrl({
        title: 'Apex Movement',
        url: 'https://apexmovement.co/?modal=inquiries',
        preferNativeShare: false,
        syncFirst: true,
      }),
    ).toBe('copied');
    expect(execCommandMock).toHaveBeenCalledWith('copy');
    expect(writeTextSyncTest).not.toHaveBeenCalled();

    // Explicit 'failed' outcome when both Clipboard API and execCommand fail (vs null for empty URL)
    expect(await shareOrCopyUrl({ title: 'Apex Movement', url: '' })).toBeNull();
    vi.stubGlobal('navigator', {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error('NotAllowedError')) },
    });
    vi.stubGlobal('document', {
      body: { appendChild: vi.fn(), removeChild: vi.fn() },
      createElement: vi.fn().mockReturnValue(fakeTextarea),
      execCommand: vi.fn().mockReturnValue(false),
    });
    expect(
      await shareOrCopyUrl({
        title: 'Apex Movement',
        url: 'https://apexmovement.co/?modal=inquiries',
        preferNativeShare: false,
      }),
    ).toBe('failed');
  });

  it('synchronizes and strips JSON-LD script tags cleanly across route transitions', () => {
    const appended: Array<{ type: string; textContent: string; remove: () => void }> = [];
    const existingRemove = vi.fn<() => void>();
    let existingNodes: Array<{ remove: () => void }> = [{ remove: existingRemove }];

    const fakeDoc = {
      head: {
        querySelectorAll: vi.fn(() => existingNodes),
        appendChild: vi.fn((node: { type: string; textContent: string }) => {
          const tracked = { ...node, remove: vi.fn() };
          appended.push(tracked);
          return tracked;
        }),
      },
      createElement: vi.fn(() => ({ type: '', textContent: '' })),
    } as unknown as Document;

    const coachCount = syncDocumentJsonLd('coach', COACH_FAQS, fakeDoc);
    expect(existingRemove).toHaveBeenCalledTimes(1);
    expect(coachCount).toBe(3);
    expect(appended).toHaveLength(3);
    expect(JSON.parse(appended[1].textContent)['@type']).toBe('Course');
    expect(JSON.parse(appended[2].textContent)['@type']).toBe('FAQPage');

    existingNodes = appended;
    expect(stripDocumentJsonLd(fakeDoc)).toBe(3);
    expect(stripDocumentJsonLd(undefined)).toBe(0);
    expect(buildRouteJsonLd('notFound')).toEqual([]);
  });

  it('validates modal query params, Save-Data preload gating, and sync dates', async () => {
    expect(isGlobalModalType('inquiries')).toBe(true);
    expect(isGlobalModalType('privacy')).toBe(true);
    expect(isGlobalModalType('terms')).toBe(true);
    expect(isGlobalModalType('about')).toBe(true);
    expect(isGlobalModalType('unknown')).toBe(false);
    expect(isGlobalModalType(null)).toBe(false);
    expect(formatSyncDate('2026-11-29T20:38:00.000Z')).toContain('2026');
    expect(formatSyncDate('not-a-date')).toBe('');

    expect(shouldPreloadCoachOnBoot('/coach')).toBe(true);
    expect(shouldPreloadCoachOnBoot('/apply')).toBe(true);
    expect(shouldPreloadCoachOnBoot('/hq/coach', '/hq/')).toBe(true);
    expect(shouldPreloadCoachOnBoot('/')).toBe(false);

    vi.stubGlobal('navigator', { connection: { saveData: true } });
    expect(isSaveDataEnabled()).toBe(true);
    expect(isSlowConnection()).toBe(true);
    expect(await preloadCoachRoute()).toBeNull();
    expect(await preloadCoachRoute({ essential: true })).toBe(Coach);

    vi.stubGlobal('navigator', { connection: { saveData: false, effectiveType: '4g' } });
    expect(isSlowConnection()).toBe(false);

    // High-RTT Wi-Fi / VPNs classified as '3g' by Chromium must NOT trigger slow-connection blocks
    vi.stubGlobal('navigator', { connection: { saveData: false, effectiveType: '3g' } });
    expect(isSlowConnection()).toBe(false);

    vi.stubGlobal('navigator', { connection: { saveData: false, effectiveType: '2g' } });
    expect(isSlowConnection()).toBe(true);
    vi.stubGlobal('navigator', { connection: { saveData: false, effectiveType: 'slow-2g' } });
    expect(isSlowConnection()).toBe(true);
  });

  it('enforces touch zoom policy and modal history/device helpers cleanly', () => {
    __resetModalStackForTests();
    expect(hasActiveModal()).toBe(false);
    const listener = vi.fn();
    const unsub = subscribeModalStack(listener);
    unsub();

    vi.stubGlobal('navigator', {
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15',
      platform: 'iPhone',
      maxTouchPoints: 5,
    });
    expect(isIOSWebKit()).toBe(true);

    vi.stubGlobal('navigator', {
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
      platform: 'MacIntel',
      maxTouchPoints: 5,
    });
    expect(isIOSWebKit()).toBe(true);

    vi.stubGlobal('navigator', {
      userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/134.0.0.0',
      platform: 'Linux x86_64',
      maxTouchPoints: 0,
    });
    expect(isIOSWebKit()).toBe(false);

    vi.stubGlobal('window', {
      history: { state: { __hqOverlayToken: 'hq-overlay-99' } },
    });
    expect(consumeModalHistorySlotForNavigation()).toBe(true);
    expect(consumeModalHistorySlotForNavigation()).toBe(false);
    __resetModalStackForTests();

    const fakeProtectedTarget = {
      closest: (sel: string) => (sel === '[data-hq-no-page-zoom="true"]' ? {} : null),
    } as unknown as EventTarget;
    const fakeTextNodeInsideProtected = {
      parentElement: fakeProtectedTarget,
    } as unknown as EventTarget;
    const fakeReadingTarget = {
      closest: () => null,
    } as unknown as EventTarget;
    expect(shouldPreventNativePageZoom(fakeProtectedTarget)).toBe(true);
    expect(shouldPreventNativePageZoom(fakeTextNodeInsideProtected)).toBe(true);
    expect(shouldPreventNativePageZoom(fakeReadingTarget)).toBe(false);
    expect(shouldPreventNativePageZoom(null)).toBe(false);
  });
});

describe('Ecosystem stats degradation guard & Skill Run fallback keys', () => {
  it('rejects zero or >50% dropped upstream payloads while preserving committed stats', () => {
    expect(
      isDegradedMetricSet(
        { players: 286, spots: 344 },
        { players: 0, spots: 344 },
        ['players', 'spots'],
      ),
    ).toBe(true);
    expect(
      isDegradedMetricSet(
        { players: 286, spots: 344 },
        { players: 120, spots: 344 },
        ['players', 'spots'],
      ),
    ).toBe(true);
    expect(
      isDegradedMetricSet(
        { players: 286, spots: 344 },
        { players: 290, spots: 350 },
        ['players', 'spots'],
      ),
    ).toBe(false);

    const degraded = mergeEcosystemStats(
      ECOSYSTEM_STATS,
      {
        apw: { totalPlayers: 0, totalSpots: 344, totalClips: 1472, totalCountries: 21 },
        speed: { players: 50, courses: 254, runs: 1278, countries: 22 },
      },
      { nowIso: '2026-12-01T00:00:00.000Z' },
    );

    expect(degraded.updatedCount).toBe(0);
    expect(degraded.rejectedApps).toEqual(['apw', 'speed']);
    expect(degraded.next.syncedAt).toBe(ECOSYSTEM_STATS.syncedAt);
  });

  it('supports Skill Run legacy fallback kpiStats keys cleanly', () => {
    const updated = mergeEcosystemStats(
      ECOSYSTEM_STATS,
      {
        skill: {
          totalAthletes: ECOSYSTEM_STATS.skill.players + 2,
          totalSkills: ECOSYSTEM_STATS.skill.challenges + 3,
          totalRuns: ECOSYSTEM_STATS.skill.sends + 5,
          totalCountries: ECOSYSTEM_STATS.skill.countries + 1,
          cities: ECOSYSTEM_STATS.skill.cities + 1,
        },
      },
      { nowIso: '2026-12-01T00:00:00.000Z' },
    );

    expect(updated.updatedCount).toBe(1);
    expect(updated.rejectedApps).toEqual([]);
    expect(updated.next.skill.players).toBe(ECOSYSTEM_STATS.skill.players + 2);
    expect(updated.next.syncedAt).toBe('2026-12-01T00:00:00.000Z');
  });
});

describe('SEO metadata, structured data & deterministic Safe-Zone OG cards', () => {
  it('defines versioned 1200x630 OG metadata per route, stripped 404 canonicalUrl, and static redirect aliases', () => {
    expect(OG_IMAGE_CACHE_BUST).toBe('v6');
    expect(ROUTES_SEO.home.canonicalUrl).toBe(`${SITE_ORIGIN}/`);
    expect(ROUTES_SEO.coach.canonicalUrl).toBe(`${SITE_ORIGIN}/coach`);
    expect(ROUTES_SEO.notFound.canonicalUrl).toBeNull();
    expect(ROUTES_SEO.coach.ogTitle).toBe('Apex Method Coach Mentorship');
    expect(ROUTES_SEO.home.image).toBe(`${SITE_ORIGIN}/og-home.png?v=${OG_IMAGE_CACHE_BUST}`);
    expect(ROUTES_SEO.coach.image).toBe(`${SITE_ORIGIN}/og-coach.png?v=${OG_IMAGE_CACHE_BUST}`);
    expect(ROUTES_SEO.notFound.robots).toBe('noindex, nofollow');
    expect(CANONICAL_SAME_AS.length).toBeGreaterThanOrEqual(5);
    expect(STATIC_REDIRECT_ROUTES.map((r) => r.fromPath)).toEqual([
      'home',
      'apply',
      'mentorship',
      'certifications',
      'inquiries',
      'contact',
    ]);

    const metadataJson = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'metadata.json'), 'utf-8'),
    );
    expect(ROUTES_SEO.home.description).toBe(metadataJson.description);
  });

  it('renders valid 1200x630 PNGs with all foreground elements within y <= 474px safe zone', () => {
    expect(OG_SAFE_ZONE_MAX_Y).toBe(474);
    expect(ACCENT_HEX.speed).toBe('#f4792f');
    expect(ACCENT_HEX.skill).toBe('#3b82f6');
    expect(ACCENT_HEX.free).toBe('#a855f7');
    expect(ACCENT_HEX.coach).toBe('#f59e0b');

    for (const route of ['home', 'coach'] as const) {
      const png = renderHqOgPng(route, ECOSYSTEM_STATS, CONFIG.cohort.nextCohort);
      expect(png.subarray(0, 8)).toEqual(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      );
      expect(png.readUInt32BE(16)).toBe(OG_WIDTH);
      expect(png.readUInt32BE(20)).toBe(OG_HEIGHT);

      const svg = buildHqOgSvg(route, ECOSYSTEM_STATS, CONFIG.cohort.nextCohort);
      expect(svg).toContain(`fill="${ACCENT_HEX.speed}"`);
      expect(svg).toContain(`fill="${ACCENT_HEX.skill}"`);
      expect(svg).toContain(`fill="${ACCENT_HEX.free}"`);

      const groupRegex = /<g\s+transform="translate\(\s*[\d.]+\s*,\s*([\d.]+)\s*\)">([\s\S]*?)<\/g>/g;
      let groupMatch: RegExpExecArray | null;
      while ((groupMatch = groupRegex.exec(svg)) !== null) {
        const groupY = Number(groupMatch[1]);
        expect(groupY).toBeLessThanOrEqual(OG_SAFE_ZONE_MAX_Y);
        const innerTextRegex = /<text[^>]*\by="(-?[\d.]+)"/g;
        let textMatch: RegExpExecArray | null;
        while ((textMatch = innerTextRegex.exec(groupMatch[2])) !== null) {
          expect(groupY + Number(textMatch[1])).toBeLessThanOrEqual(OG_SAFE_ZONE_MAX_Y);
        }
      }

      const strippedGroups = svg.replace(groupRegex, '');
      const topTextRegex = /<text[^>]*\by="([\d.]+)"/g;
      let topTextMatch: RegExpExecArray | null;
      while ((topTextMatch = topTextRegex.exec(strippedGroups)) !== null) {
        expect(Number(topTextMatch[1])).toBeLessThanOrEqual(OG_SAFE_ZONE_MAX_Y);
      }
    }
  });

  it('builds valid Organization, WebSite, ItemList, Course, and FAQPage JSON-LD', () => {
    expect(buildOrganizationJsonLd(CANONICAL_SAME_AS)['@type']).toBe('Organization');
    expect(buildWebSiteJsonLd()['@type']).toBe('WebSite');
    expect(buildEcosystemItemListJsonLd().itemListElement.length).toBeGreaterThanOrEqual(5);
    expect(
      buildCourseJsonLd(ROUTES_SEO.coach.description, `${SITE_ORIGIN}/coach`)['@type'],
    ).toBe('Course');
    expect(buildFaqPageJsonLd(COACH_FAQS).mainEntity).toHaveLength(COACH_FAQS.length);

    expect(buildRouteJsonLd('home')).toHaveLength(3);
    expect(buildRouteJsonLd('coach', { faqs: COACH_FAQS })).toHaveLength(3);
    expect(buildRouteJsonLd('coach')).toHaveLength(2);
  });
});

describe('CONFIG, Ecosystem data invariants & asset hygiene', () => {
  it('switches CONFIG.cohort copy cleanly across full-open, partial-open, and sold-out states', () => {
    expect(CONFIG.cohort.spotsLeft).toBe(20);
    expect(CONFIG.cohort.totalSpots).toBe(20);
    expect(CONFIG.cohort.date).toBe('Feb 20');
    expect(CONFIG.cohort.fullDate).toBe('February 20, 2027');
    expect(CONFIG.cohort.primaryCtaLabel).toBe('Apply Now');
    expect(CONFIG.cohort.heroPillLabel).toBe('20 Max · Feb 20');
    expect(CONFIG.cohort.activeCohortLabel).toBe('February 20, 2027');
    expect(CONFIG.cohort.finalCtaKicker).toBe('20-Coach Cap · February 20, 2027');
    expect(COPYRIGHT_YEAR).toBeGreaterThanOrEqual(2026);

    const partialOpenCohort = createCohortConfig({
      spotsLeft: 4,
      totalSpots: 20,
      date: 'Feb 20',
      fullDate: 'February 20, 2027',
      endDate: 'May 20, 2027',
      nextCohort: 'Q2 2027',
      enrollmentDeadline: 'Feb 17',
    });
    expect(partialOpenCohort.primaryCtaLabel).toBe('Apply Now');
    expect(partialOpenCohort.heroPillLabel).toBe('4/20 Spots · Feb 20');
    expect(partialOpenCohort.finalCtaKicker).toBe('4 of 20 Spots Left · February 20, 2027');
    expect(partialOpenCohort.description).toContain('close Feb 17');

    const soldOutCohort = createCohortConfig({
      spotsLeft: 0,
      totalSpots: 20,
      date: 'Feb 20',
      fullDate: 'February 20, 2027',
      endDate: 'May 20, 2027',
      nextCohort: 'Q2 2027',
    });
    expect(soldOutCohort.primaryCtaLabel).toBe('Apply for Q2 2027');
    expect(soldOutCohort.heroPillLabel).toBe('Q2 2027 Enrollment');
    expect(soldOutCohort.activeCohortLabel).toBe('Q2 2027');
  });

  it('maintains symmetric 4-app ecosystem data, mission targets, and coach datasets', () => {
    expect(ECOSYSTEM_APPS.map((a) => a.id)).toEqual(['hq', 'apw', 'speed', 'skill']);
    expect(CONFIG.brand).toBe('Apex Movement CO');
    expect(PORTFOLIO_APPS).toHaveLength(3);
    expect(PORTFOLIO_CORE).toHaveLength(3);
    expect(PORTFOLIO_RESOURCES).toHaveLength(3);
    expect(INQUIRY_CHANNELS.filter((c) => c.href.startsWith('mailto:'))).toHaveLength(2);
    expect(MISSION_TARGETS).toEqual({ countries: 100, players: 1000, spots: 1000, clips: 10000 });

    for (const app of PORTFOLIO_APPS) {
      expect(app.deepLinks).toHaveLength(4);
      expect(app.statsLine).toBeTruthy();
    }

    expect(COACH_ALUMNI).toHaveLength(32);
    expect(COACH_OUTCOME_TRACKS).toHaveLength(3);
    expect(COHORT_COMMITMENT_SPECS).toHaveLength(4);
    expect(COHORT_COMMITMENT_SPECS).toContain(`${CONFIG.cohort.totalSpots}-Coach Cap`);
    expect(ENROLLMENT_STEPS).toHaveLength(3);
    expect(ENROLLMENT_STEPS.some((s) => s.detail.includes(`${CONFIG.cohort.totalSpots} seats`))).toBe(true);
    expect(ASSISTANT_COACHES).toHaveLength(3);
    expect(PROGRAM_MODULES.filter((m) => m.track === 'coaching')).toHaveLength(3);
    expect(PROGRAM_MODULES.filter((m) => m.track === 'business')).toHaveLength(3);
    expect(COACH_FAQS.length).toBeGreaterThanOrEqual(10);
  });

  it('enforces self-hosted font, icon, portrait, and hero media budgets plus repo hygiene', () => {
    const rootDir = process.cwd();
    const publicDir = path.resolve(rootDir, 'public');

    for (const fontFile of [
      'space-grotesk-latin.woff2',
      'space-grotesk-latin-ext.woff2',
      'inter-latin.woff2',
      'inter-latin-ext.woff2',
      'jetbrains-mono-latin.woff2',
      'jetbrains-mono-latin-ext.woff2',
    ]) {
      const fontPath = path.join(publicDir, 'fonts', fontFile);
      expect(fs.existsSync(fontPath)).toBe(true);
      expect(fs.statSync(fontPath).size).toBeGreaterThan(10_000);
    }

    const expectedSquareIcons: Array<[string, number]> = [
      ['favicon-32x32.png', 32],
      ['apple-touch-icon.png', 180],
      ['logo-512.png', 512],
    ];
    for (const [iconFile, dim] of expectedSquareIcons) {
      const buf = fs.readFileSync(path.join(publicDir, iconFile));
      expect(buf.readUInt32BE(16)).toBe(dim);
      expect(buf.readUInt32BE(20)).toBe(dim);
    }

    expect(fs.existsSync(path.join(publicDir, 'ryanford.webp'))).toBe(true);
    expect(fs.statSync(path.join(publicDir, 'autumn.webp')).size).toBeLessThan(80_000);

    expect(HERO_CLIPS).toHaveLength(3);
    for (const clip of HERO_CLIPS) {
      const posterPath = path.join(publicDir, clip.poster.replace(/^\/+/, ''));
      const mp4Path = path.join(publicDir, clip.mp4.replace(/^\/+/, ''));
      expect(fs.existsSync(posterPath)).toBe(true);
      expect(fs.existsSync(mp4Path)).toBe(true);
      expect(fs.statSync(posterPath).size).toBeGreaterThan(15_000);
      expect(fs.statSync(mp4Path).size).toBeLessThan(500_000);
    }

    // Retired Lucide icons must not be imported in src/
    const walkTs = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) return entry.name === '__tests__' ? [] : walkTs(full);
        return /\.(ts|tsx)$/.test(entry.name) ? [full] : [];
      });
    for (const file of walkTs(path.join(rootDir, 'src'))) {
      const content = fs.readFileSync(file, 'utf-8');
      const lucideImport = content.match(/import\s*\{([^}]+)\}\s*from\s*['"]lucide-react['"]/);
      if (lucideImport) {
        expect(lucideImport[1]).not.toMatch(/\b(ExternalLink|Share2|ShieldAlert|Sparkles)\b/);
      }
    }

    expect(fs.existsSync(path.join(publicDir, 'apexlogo.png'))).toBe(false);
    expect(fs.existsSync(path.join(rootDir, 'bun.lock'))).toBe(false);
    expect(fs.existsSync(path.join(rootDir, 'bun.lockb'))).toBe(false);
    expect(fs.existsSync(path.join(publicDir, 'assets', 'aistudio'))).toBe(false);

    // Repo-wide anti-crop flex+truncate guard & RFC-4648 / PNG data-URI integrity guard
    const walkSourceFiles = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) return entry.name === '__tests__' ? [] : walkSourceFiles(full);
        return /\.(ts|tsx|css)$/.test(entry.name) ? [full] : [];
      });

    const classAttrRegex = /className\s*=\s*(?:\{cn\(([\s\S]*?)\)\}|["'`]([^"'`]+)["'`])/g;
    const stringLitRegex = /["'`]([^"'`]+)["'`]/g;
    const dataBase64Regex = /data:([^;,]+)(?:;charset=[^;,]+)?;base64,([A-Za-z0-9+/=\s]+)/g;

    for (const file of walkSourceFiles(path.join(rootDir, 'src'))) {
      const content = fs.readFileSync(file, 'utf-8');
      const relFile = path.relative(rootDir, file);

      if (/\.(ts|tsx)$/.test(file)) {
        let classMatch: RegExpExecArray | null;
        while ((classMatch = classAttrRegex.exec(content)) !== null) {
          const rawGroup = classMatch[1] ?? `"${classMatch[2] ?? ''}"`;
          const tokens: string[] = [];
          let strMatch: RegExpExecArray | null;
          while ((strMatch = stringLitRegex.exec(rawGroup)) !== null) {
            tokens.push(...strMatch[1].trim().split(/\s+/).filter(Boolean));
          }
          const bareTokens = tokens.map((t) => t.split(':').pop() ?? t);
          const hasFlexDisplay = bareTokens.includes('flex') || bareTokens.includes('inline-flex');
          const hasTruncate = bareTokens.includes('truncate');
          expect(
            hasFlexDisplay && hasTruncate,
            `${relFile} combines flex/inline-flex and truncate on the same element (${tokens.join(' ')})`,
          ).toBe(false);
        }
      }

      let b64Match: RegExpExecArray | null;
      while ((b64Match = dataBase64Regex.exec(content)) !== null) {
        const mime = b64Match[1].toLowerCase();
        const cleaned = b64Match[2].replace(/\s+/g, '');
        expect(cleaned.length % 4, `${relFile} has unpadded base64 data URI`).toBe(0);
        expect(cleaned).toMatch(/^[A-Za-z0-9+/]+={0,2}$/);
        const decoded = Buffer.from(cleaned, 'base64');
        expect(decoded.length).toBeGreaterThan(0);
        if (mime === 'image/png') {
          expect(decoded.subarray(0, 8)).toEqual(
            Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
          );
          expect(decoded.subarray(12, 16).toString('ascii')).toBe('IHDR');
          expect(decoded.subarray(decoded.length - 8, decoded.length - 4).toString('ascii')).toBe(
            'IEND',
          );
        }
      }
    }
  });
});

describe('Deterministic SSR rendering & post-build dist verification', () => {
  it('renders deterministic static SSR HTML for / and /coach without Suspense placeholders, video leaks, or logo img requests', () => {
    const homeSsr = renderToString(
      React.createElement(StaticRouter, { location: '/' }, React.createElement(AppShell)),
    );
    const coachSsr = renderToString(
      React.createElement(
        StaticRouter,
        { location: '/coach' },
        React.createElement(AppShell, { coachElement: React.createElement(Coach) }),
      ),
    );

    expect(homeSsr).toContain('Move better in the real world.');
    expect(homeSsr).toContain('Open parkour platforms');
    expect(homeSsr).toContain('/media/apex-hero-1.webp');
    expect(homeSsr).toContain(`© ${COPYRIGHT_YEAR} APEX MOVEMENT CO`);
    expect(homeSsr).toContain('<svg');
    expect(homeSsr).not.toContain('/apexlogo.png');
    expect(homeSsr).not.toContain('src="/media/apex-hero-1.mp4"');

    expect(coachSsr).toContain('Turn your parkour skills into scalable coaching');
    expect(coachSsr).toContain('Browse verified coaches on the public APW Coach Ledger');
    expect(coachSsr).not.toContain('Verify 13');
    expect(coachSsr).not.toContain('id="coach-cohort-banner"');
    expect(coachSsr).not.toContain('aria-label="Loading page"');
  });

  it('verifies prerendered dist/ HTML, strict CSP img-src, LCP preload ordering, 404 hygiene, and redirect stubs', () => {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (!fs.existsSync(distDir)) return;

    const assertCspPrecedesScripts = (html: string) => {
      const cspIdx = html.indexOf('http-equiv="Content-Security-Policy"');
      const scriptIdx = html.indexOf('<script');
      expect(cspIdx).toBeGreaterThan(0);
      expect(scriptIdx).toBeGreaterThan(cspIdx);
    };

    expect(fs.existsSync(path.join(distDir, 'assets', 'aistudio'))).toBe(false);

    const distIndex = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
    assertCspPrecedesScripts(distIndex);
    expect(distIndex).toContain("img-src 'self' data:");
    expect(distIndex).not.toContain('assets.skool.com');
    const lcpPreloadIdx = distIndex.indexOf('href="/media/apex-hero-1.webp"');
    const firstScriptIdx = distIndex.indexOf('<script');
    expect(lcpPreloadIdx).toBeGreaterThan(0);
    expect(lcpPreloadIdx).toBeLessThan(firstScriptIdx);
    expect(distIndex).toContain("script-src 'self' 'sha256-");
    expect(distIndex).toContain(`og-home.png?v=${OG_IMAGE_CACHE_BUST}`);
    expect(distIndex).toContain('Move better in the real world.');

    const distCoach = fs.readFileSync(path.join(distDir, 'coach', 'index.html'), 'utf-8');
    assertCspPrecedesScripts(distCoach);
    expect(distCoach).toContain('property="og:title" content="Apex Method Coach Mentorship"');
    expect(distCoach).toContain(`og-coach.png?v=${OG_IMAGE_CACHE_BUST}`);
    expect(distCoach).toContain('Turn your parkour skills into scalable coaching');
    expect(distCoach).toContain(CONFIG.cohort.fullDate);
    expect(distCoach).toMatch(/<link rel="modulepreload" crossorigin href="\/assets\/Coach-[^"]+\.js" \/>/);
    expect(distCoach).not.toContain('aria-label="Loading page"');

    const distSitemap = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf-8');
    expect(distSitemap).toContain(`<lastmod>${ECOSYSTEM_STATS.syncedAt.slice(0, 10)}</lastmod>`);
    expect(distSitemap).toContain(`<lastmod>${COACH_LASTMOD}</lastmod>`);

    const dist404 = fs.readFileSync(path.join(distDir, '404.html'), 'utf-8');
    assertCspPrecedesScripts(dist404);
    expect(dist404).toContain('<title>Page Not Found | Apex Movement</title>');
    expect(dist404).toContain('<div id="root"></div>');
    expect(dist404).not.toContain('rel="canonical"');
    expect(dist404).not.toContain('property="og:url"');
    expect(dist404).not.toContain('name="twitter:url"');
    expect(dist404).not.toContain('application/ld+json');

    for (const alias of STATIC_REDIRECT_ROUTES) {
      const stubPath = path.join(distDir, alias.fromPath, 'index.html');
      expect(fs.existsSync(stubPath)).toBe(true);
      const stubHtml = fs.readFileSync(stubPath, 'utf-8');
      assertCspPrecedesScripts(stubHtml);
      expect(stubHtml).toContain('window.location.replace');
    }
  });
});
