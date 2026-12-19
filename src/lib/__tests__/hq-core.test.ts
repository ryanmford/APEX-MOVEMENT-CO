import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  buildSisterAppUrl,
  buildTrackedUrl,
  captureSessionUtms,
  extractUtmParams,
  getInitialTheme,
  shareOrCopyUrl,
  syncThemeDom,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  buildEcosystemItemListJsonLd,
  buildCourseJsonLd,
  buildFaqPageJsonLd,
  isDegradedMetricSet,
  isGlobalModalType,
  isSaveDataEnabled,
  isSisterWebAppUrl,
  isSlowConnection,
  isUtmForwardHost,
  mergeEcosystemStats,
  formatSyncDate,
  ECOSYSTEM_URLS,
  MISSION_TARGETS,
  OG_IMAGE_CACHE_BUST,
  ROUTES_SEO,
  STATIC_REDIRECT_ROUTES,
  SITE_ORIGIN,
  THEME_STORAGE_KEY,
  CANONICAL_SAME_AS,
  UTM_FORWARD_HOSTS,
} from '../apex-utils';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { preloadCoachRoute, shouldPreloadCoachOnBoot } from '../route-preload';
import { buildOverlayHistoryState } from '../../hooks/useModalBehavior';
import { AppShell } from '../../App';
import { stripDocumentJsonLd } from '../../components/SEO';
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
  createCohortConfig,
  ECOSYSTEM_APPS,
  ECOSYSTEM_PATHWAY,
  ECOSYSTEM_STATS,
  HERO_CLIPS,
  INQUIRY_CHANNELS,
  PORTFOLIO_APPS,
  PORTFOLIO_CORE,
} from '../../data';
import {
  COACH_ALUMNI,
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

describe('buildSisterAppUrl, UTM attribution, OS theme fallback & share helpers', () => {
  it('appends theme query param cleanly to bare URLs', () => {
    expect(buildSisterAppUrl('https://apexspeedrun.com/', { theme: 'dark' })).toBe(
      'https://apexspeedrun.com?theme=dark',
    );
    expect(buildSisterAppUrl('https://apexskillrun.com', { theme: 'light' })).toBe(
      'https://apexskillrun.com?theme=light',
    );
  });

  it('joins subpath and preserves existing query strings and hashes', () => {
    expect(
      buildSisterAppUrl('https://apexspeedrun.com/', { path: '/players/ryan', theme: 'dark' }),
    ).toBe('https://apexspeedrun.com/players/ryan?theme=dark');
    expect(buildSisterAppUrl('https://apexspeedrun.com?ref=hq', { theme: 'light' })).toBe(
      'https://apexspeedrun.com?ref=hq&theme=light',
    );
    expect(
      buildSisterAppUrl(
        'https://apexmovement.co/coach?utm_source=apexspeedrun&utm_campaign=scaling-skool',
        { theme: 'dark' },
      ),
    ).toBe(
      'https://apexmovement.co/coach?utm_source=apexspeedrun&utm_campaign=scaling-skool&theme=dark',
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

    const directSpeedLab = buildTrackedUrl(ECOSYSTEM_URLS.speedRun, {
      path: '/lab',
      theme: 'light',
      placement: 'portfolio_chip_speed_video_lab',
      sessionUtms: {},
    });
    expect(directSpeedLab).toBe('https://apexspeedrun.com/lab?theme=light');

    // Upstream external UTMs ARE forwarded across sister web apps
    const forwardedSister = buildTrackedUrl(ECOSYSTEM_URLS.speedRun, {
      path: '/setters',
      theme: 'dark',
      placement: 'portfolio_chip_speed_setters',
      sessionUtms: { utm_source: 'youtube', utm_medium: 'video', utm_campaign: 'launch' },
    });
    expect(forwardedSister).toContain('theme=dark');
    expect(forwardedSister).toContain('utm_source=youtube');
    expect(forwardedSister).toContain('utm_medium=video');
    expect(forwardedSister).toContain('utm_campaign=launch');
    expect(forwardedSister).toContain('utm_content=portfolio_chip_speed_setters');

    // Direct visits to external conversion destinations DO stamp utm_source=apexmovement_hq
    const directExternal = buildTrackedUrl('https://www.skool.com/parkour', {
      placement: 'hero_skool',
      campaign: 'hq_hub',
      sessionUtms: {},
    });
    expect(directExternal).toContain('utm_source=apexmovement_hq');
    expect(directExternal).toContain('utm_medium=website');
    expect(directExternal).toContain('utm_campaign=hq_hub');
    expect(directExternal).toContain('utm_content=hero_skool');

    // mailto: links and non-allowlisted 3rd-party social profiles must remain untouched (SKILL-053)
    const mailto = 'mailto:apexmovement@gmail.com?subject=Test';
    expect(buildTrackedUrl(mailto, { placement: 'inquiry', sessionUtms: incoming })).toBe(mailto);

    expect(UTM_FORWARD_HOSTS.has('calendly.com')).toBe(true);
    expect(UTM_FORWARD_HOSTS.has('skool.com')).toBe(true);
    expect(isUtmForwardHost('https://calendly.com/apexmovement/coach')).toBe(true);
    expect(isUtmForwardHost('https://www.skool.com/apexmovement/about')).toBe(true);
    expect(isUtmForwardHost('https://shop.apexmovement.com/')).toBe(true);
    expect(isUtmForwardHost('https://apexmovement.substack.com/')).toBe(true);
    expect(isUtmForwardHost('https://apexdenver.com')).toBe(true);
    expect(isUtmForwardHost('https://ryanmford.github.io/apexparkourworld/coaches')).toBe(true);
    expect(isUtmForwardHost('https://ryanmford.github.io/unrelated-repo')).toBe(false);
    expect(isUtmForwardHost('https://www.instagram.com/tlynncarpenter')).toBe(false);
    expect(isUtmForwardHost('https://youtube.com/apexmovement')).toBe(false);
    expect(isUtmForwardHost('https://x.com/apexmvmnt')).toBe(false);

    const igStaff = 'https://www.instagram.com/tlynncarpenter';
    expect(
      buildTrackedUrl(igStaff, {
        placement: 'staff_taylor_carpenter',
        campaign: 'coach_mentorship',
        sessionUtms: incoming,
      }),
    ).toBe(igStaff);

    const ytResource = 'https://youtube.com/apexmovement';
    expect(
      buildTrackedUrl(ytResource, {
        placement: 'resource_youtube',
        sessionUtms: incoming,
      }),
    ).toBe(ytResource);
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

    // 1. Orphan partial UTM without utm_source must be rejected on cold session
    expect(captureSessionUtms()).toEqual({});
    expect(store.size).toBe(0);

    // 2. Full inbound campaign with utm_source is stored cleanly
    currentSearch = '?utm_source=apexspeedrun&utm_medium=promo_footer&utm_campaign=mentorship';
    expect(captureSessionUtms()).toEqual({
      utm_source: 'apexspeedrun',
      utm_medium: 'promo_footer',
      utm_campaign: 'mentorship',
    });

    // 3. Same-source follow-up navigation merges non-destructively without erasing utm_medium/utm_campaign
    currentSearch = '?utm_source=apexspeedrun&utm_content=hero_cta';
    expect(captureSessionUtms()).toEqual({
      utm_source: 'apexspeedrun',
      utm_medium: 'promo_footer',
      utm_campaign: 'mentorship',
      utm_content: 'hero_cta',
    });

    // 4. Orphan partial UTM when an active utm_source exists merges non-destructively
    currentSearch = '?utm_term=denver';
    expect(captureSessionUtms()).toEqual({
      utm_source: 'apexspeedrun',
      utm_medium: 'promo_footer',
      utm_campaign: 'mentorship',
      utm_content: 'hero_cta',
      utm_term: 'denver',
    });

    // 5. Distinct new utm_source replaces previous campaign atomically without stale keys leaking across sources
    currentSearch = '?utm_source=youtube&utm_medium=video';
    expect(captureSessionUtms()).toEqual({
      utm_source: 'youtube',
      utm_medium: 'video',
    });
  });

  it('resolves theme in priority order (?theme= -> localStorage -> OS prefers-color-scheme -> dark) and syncs colorScheme', () => {
    const local = new Map<string, string>();
    let currentSearch = '';
    let osPrefersLight = true;

    const classListSet = new Set<string>(['dark']);
    const docStyle: Record<string, string> = {};
    let metaThemeColor = '#030303';

    vi.stubGlobal('window', {
      get location() {
        return { search: currentSearch };
      },
      localStorage: {
        getItem: (k: string) => local.get(k) ?? null,
        setItem: (k: string, v: string) => {
          local.set(k, v);
        },
      },
      matchMedia: (query: string) => ({
        matches: query === '(prefers-color-scheme: light)' ? osPrefersLight : false,
      }),
    });

    vi.stubGlobal('document', {
      documentElement: {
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
    expect(metaThemeColor.toLowerCase()).toBe('#fafafa');

    // Cold visit with OS dark mode falls back to 'dark'
    osPrefersLight = false;
    expect(getInitialTheme()).toBe('dark');
    syncThemeDom('dark');
    expect(classListSet.has('dark')).toBe(true);
    expect(docStyle.colorScheme).toBe('dark');
    expect(metaThemeColor).toBe('#030303');

    // Saved localStorage overrides OS preference
    osPrefersLight = true;
    local.set(THEME_STORAGE_KEY, 'dark');
    expect(getInitialTheme()).toBe('dark');

    // Explicit ?theme=light overrides saved localStorage
    currentSearch = '?theme=light';
    expect(getInitialTheme()).toBe('light');
  });

  it('distinguishes native share vs clipboard copy and handles AbortError cleanly', async () => {
    const shareMock = vi.fn().mockResolvedValue(undefined);
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', {
      share: shareMock,
      clipboard: { writeText: writeTextMock },
    });

    const shared = await shareOrCopyUrl({
      title: 'Apex Movement',
      url: 'https://apexmovement.co/?modal=inquiries',
      preferNativeShare: true,
    });
    expect(shared).toBe('shared');
    expect(shareMock).toHaveBeenCalledTimes(1);
    expect(writeTextMock).not.toHaveBeenCalled();

    const copied = await shareOrCopyUrl({
      title: 'Apex Movement',
      url: 'https://apexmovement.co/?modal=inquiries',
      preferNativeShare: false,
    });
    expect(copied).toBe('copied');
    expect(writeTextMock).toHaveBeenCalledWith('https://apexmovement.co/?modal=inquiries');

    const abortErr = Object.assign(new Error('User cancelled'), { name: 'AbortError' });
    shareMock.mockRejectedValueOnce(abortErr);
    const aborted = await shareOrCopyUrl({
      title: 'Apex Movement',
      url: 'https://apexmovement.co/?modal=inquiries',
      preferNativeShare: true,
    });
    expect(aborted).toBeNull();

    // syncFirst executes synchronous execCommand('copy') before async navigator.clipboard.writeText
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
    const appendChildMock = vi.fn();
    const removeChildMock = vi.fn();
    vi.stubGlobal('navigator', {
      clipboard: { writeText: writeTextSyncTest },
    });
    vi.stubGlobal('document', {
      body: { appendChild: appendChildMock, removeChild: removeChildMock },
      createElement: vi.fn().mockReturnValue(fakeTextarea),
      execCommand: execCommandMock,
    });

    const syncCopied = await shareOrCopyUrl({
      title: 'Apex Movement',
      url: 'https://apexmovement.co/?modal=inquiries',
      preferNativeShare: false,
      syncFirst: true,
    });
    expect(syncCopied).toBe('copied');
    expect(execCommandMock).toHaveBeenCalledWith('copy');
    expect(writeTextSyncTest).not.toHaveBeenCalled();
    expect(appendChildMock).toHaveBeenCalledWith(fakeTextarea);
    expect(removeChildMock).toHaveBeenCalledWith(fakeTextarea);
  });

  it('strips all application/ld+json script nodes on client 404 transitions via stripDocumentJsonLd', () => {
    const removeA = vi.fn();
    const removeB = vi.fn();
    const fakeDoc = {
      head: {
        querySelectorAll: vi.fn().mockReturnValue([{ remove: removeA }, { remove: removeB }]),
      },
    } as unknown as Pick<Document, 'head'>;

    const removedCount = stripDocumentJsonLd(fakeDoc);
    expect(removedCount).toBe(2);
    expect(removeA).toHaveBeenCalledTimes(1);
    expect(removeB).toHaveBeenCalledTimes(1);
    expect(stripDocumentJsonLd(undefined)).toBe(0);
  });

  it('validates modal query params, overlay history key stripping, Save-Data speculative preload gating, and sync dates cleanly', async () => {
    expect(isGlobalModalType('inquiries')).toBe(true);
    expect(isGlobalModalType('privacy')).toBe(true);
    expect(isGlobalModalType('terms')).toBe(true);
    expect(isGlobalModalType('about')).toBe(true);
    expect(isGlobalModalType('unknown')).toBe(false);
    expect(isGlobalModalType(null)).toBe(false);
    expect(formatSyncDate('2026-11-29T20:38:00.000Z')).toContain('2026');
    expect(formatSyncDate('not-a-date')).toBe('');

    // Strip React Router location key on temporary overlay pushState slots
    const nextOverlayState = buildOverlayHistoryState(
      { key: 'router-key-123', idx: 2, usr: { from: '/' } },
      { hqMobileDrawer: 'drawer-1' },
    );
    expect(nextOverlayState).toEqual({
      idx: 2,
      usr: { from: '/' },
      hqMobileDrawer: 'drawer-1',
    });
    expect('key' in nextOverlayState).toBe(false);

    expect(shouldPreloadCoachOnBoot('/coach')).toBe(true);
    expect(shouldPreloadCoachOnBoot('/coach/')).toBe(true);
    expect(shouldPreloadCoachOnBoot('/apply')).toBe(true);
    expect(shouldPreloadCoachOnBoot('/mentorship')).toBe(true);
    expect(shouldPreloadCoachOnBoot('/certifications')).toBe(true);
    expect(shouldPreloadCoachOnBoot('/hq/coach', '/hq/')).toBe(true);
    expect(shouldPreloadCoachOnBoot('/')).toBe(false);
    expect(shouldPreloadCoachOnBoot('/inquiries')).toBe(false);

    vi.stubGlobal('navigator', { connection: { saveData: true } });
    expect(isSaveDataEnabled()).toBe(true);
    expect(isSlowConnection()).toBe(true);
    // Speculative hover/focus/idle preload aborts under Save-Data / slow connection
    expect(await preloadCoachRoute()).toBeNull();
    expect(
      await preloadCoachRoute({ nativeEvent: new Event('pointerenter') } as unknown as React.SyntheticEvent),
    ).toBeNull();
    // Essential cold-boot preload bypasses Save-Data so direct /coach hydration never flashes
    expect(await preloadCoachRoute({ essential: true })).toBe(Coach);

    vi.stubGlobal('navigator', { connection: { saveData: false, effectiveType: '2g' } });
    expect(isSaveDataEnabled()).toBe(false);
    expect(isSlowConnection()).toBe(true);
    vi.stubGlobal('navigator', { connection: { saveData: false, effectiveType: '4g' } });
    expect(isSlowConnection()).toBe(false);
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
    expect(degraded.next.apw.players).toBe(ECOSYSTEM_STATS.apw.players);
    expect(degraded.next.speed.players).toBe(ECOSYSTEM_STATS.speed.players);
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
    expect(updated.next.skill.challenges).toBe(ECOSYSTEM_STATS.skill.challenges + 3);
    expect(updated.next.skill.sends).toBe(ECOSYSTEM_STATS.skill.sends + 5);
    expect(updated.next.syncedAt).toBe('2026-12-01T00:00:00.000Z');
  });
});

describe('ROUTES_SEO, redirect stubs, structured data & deterministic Safe-Zone OG cards', () => {
  it('defines versioned 1200x630 OG metadata per route, stripped 404 canonicalUrl, pure Coach ogTitle, and static redirect aliases', () => {
    expect(OG_IMAGE_CACHE_BUST).toBe('v4');
    expect(ROUTES_SEO.home.canonicalUrl).toBe(`${SITE_ORIGIN}/`);
    expect(ROUTES_SEO.coach.canonicalUrl).toBe(`${SITE_ORIGIN}/coach`);
    expect(ROUTES_SEO.notFound.canonicalUrl).toBeNull();
    expect(ROUTES_SEO.home.fullTitle).not.toBe(ROUTES_SEO.coach.fullTitle);
    expect(ROUTES_SEO.coach.ogTitle).toBe('Apex Method Coach Mentorship');
    expect(ROUTES_SEO.home.description).not.toBe(ROUTES_SEO.coach.description);
    expect(ROUTES_SEO.home.imageWidth).toBe(OG_WIDTH);
    expect(ROUTES_SEO.home.imageHeight).toBe(OG_HEIGHT);
    expect(ROUTES_SEO.coach.imageWidth).toBe(OG_WIDTH);
    expect(ROUTES_SEO.coach.imageHeight).toBe(OG_HEIGHT);
    expect(ROUTES_SEO.home.image).toBe(`${SITE_ORIGIN}/og-home.png?v=${OG_IMAGE_CACHE_BUST}`);
    expect(ROUTES_SEO.coach.image).toBe(`${SITE_ORIGIN}/og-coach.png?v=${OG_IMAGE_CACHE_BUST}`);
    expect(ROUTES_SEO.notFound.image).toBe(`${SITE_ORIGIN}/og-home.png?v=${OG_IMAGE_CACHE_BUST}`);
    expect(ROUTES_SEO.notFound.robots).toBe('noindex, nofollow');
    expect(ROUTES_SEO.notFound.fullTitle).toContain('Page Not Found');
    expect(ROUTES_SEO.notFound.ogTitle).toBe(ROUTES_SEO.home.fullTitle);
    expect(ROUTES_SEO.notFound.ogDescription).toBe(ROUTES_SEO.home.description);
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

  it('bundles deterministic Space Grotesk & JetBrains Mono TTFs, keeps all OG foreground elements <= y=474px safe zone, and renders valid 1200x630 PNGs', () => {
    expect(OG_SAFE_ZONE_MAX_Y).toBe(474);
    const fontsDir = path.resolve(process.cwd(), 'assets/fonts');
    expect(fs.existsSync(path.join(fontsDir, 'SpaceGrotesk-Bold.ttf'))).toBe(true);
    expect(fs.existsSync(path.join(fontsDir, 'JetBrainsMono-Bold.ttf'))).toBe(true);
    expect(fs.existsSync(path.join(fontsDir, 'JetBrainsMono-SemiBold.ttf'))).toBe(true);

    const homePng = renderHqOgPng('home', ECOSYSTEM_STATS, CONFIG.cohort.nextCohort);
    const coachPng = renderHqOgPng('coach', ECOSYSTEM_STATS, CONFIG.cohort.nextCohort);

    expect(homePng.subarray(0, 8)).toEqual(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    );
    expect(coachPng.subarray(0, 8)).toEqual(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    );
    expect(homePng.readUInt32BE(16)).toBe(OG_WIDTH);
    expect(homePng.readUInt32BE(20)).toBe(OG_HEIGHT);
    expect(coachPng.readUInt32BE(16)).toBe(OG_WIDTH);
    expect(coachPng.readUInt32BE(20)).toBe(OG_HEIGHT);

    for (const route of ['home', 'coach'] as const) {
      const svg = buildHqOgSvg(route, ECOSYSTEM_STATS, CONFIG.cohort.nextCohort);
      expect(svg).toContain('fill="#f4792f"');
      expect(svg).toContain('fill="#3b82f6"');
      expect(svg).toContain('fill="#a855f7"');
      expect(svg).not.toContain('#fe732c');
      expect(svg).toContain('<rect x="80" y="380" width="1040" height="90"');
      expect(svg).toContain(
        'y="60" fill="#ffffff" font-family="\'JetBrains Mono\', monospace" font-size="15" font-weight="700"',
      );

      // Every translated group + nested text y coordinate must sit within OG_SAFE_ZONE_MAX_Y (474px)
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

      // Every top-level <text y="..."> coordinate must also sit within OG_SAFE_ZONE_MAX_Y (474px)
      const strippedGroups = svg.replace(groupRegex, '');
      const topTextRegex = /<text[^>]*\by="([\d.]+)"/g;
      let topTextMatch: RegExpExecArray | null;
      while ((topTextMatch = topTextRegex.exec(strippedGroups)) !== null) {
        expect(Number(topTextMatch[1])).toBeLessThanOrEqual(OG_SAFE_ZONE_MAX_Y);
      }
    }
  });

  it('builds valid Organization, WebSite, ItemList, Course, and FAQPage JSON-LD', () => {
    const org = buildOrganizationJsonLd(CANONICAL_SAME_AS);
    const site = buildWebSiteJsonLd();
    const list = buildEcosystemItemListJsonLd();
    const course = buildCourseJsonLd(
      ROUTES_SEO.coach.description,
      ROUTES_SEO.coach.canonicalUrl ?? `${SITE_ORIGIN}/coach`,
    );
    const faq = buildFaqPageJsonLd(COACH_FAQS);

    expect(org['@type']).toBe('Organization');
    expect(site['@type']).toBe('WebSite');
    expect(list['@type']).toBe('ItemList');
    expect(list.itemListElement.length).toBeGreaterThanOrEqual(5);
    expect(course['@type']).toBe('Course');
    expect(faq['@type']).toBe('FAQPage');
    expect(faq.mainEntity).toHaveLength(COACH_FAQS.length);

    const stagingOrigin = 'https://preview.apexmovement.co';
    expect(buildOrganizationJsonLd(CANONICAL_SAME_AS, stagingOrigin).url).toBe(`${stagingOrigin}/`);
    expect(buildWebSiteJsonLd(stagingOrigin).url).toBe(`${stagingOrigin}/`);
    expect(
      buildCourseJsonLd(ROUTES_SEO.coach.description, `${stagingOrigin}/coach`, stagingOrigin)
        .provider.sameAs,
    ).toBe(`${stagingOrigin}/`);
  });
});

describe('CONFIG, Ecosystem parity & APW-009 terminology discipline', () => {
  it('dynamically switches CONFIG.cohort banners and CTA copy between sold-out and open spots', () => {
    expect(CONFIG.cohort.bannerFull).toContain(CONFIG.cohort.nextCohort);
    expect(CONFIG.cohort.bannerMedium).toContain(CONFIG.cohort.nextCohort);
    expect(CONFIG.cohort.bannerShort).toContain(CONFIG.cohort.nextCohort);
    expect(CONFIG.cohort.description).toContain(CONFIG.cohort.nextCohort);
    expect(CONFIG.cohort.description).toContain(CONFIG.cohort.fullDate);
    expect(CONFIG.cohort.primaryCtaLabel).toBe(`Apply for ${CONFIG.cohort.nextCohort}`);
    expect(CONFIG.cohort.heroPillLabel).toBe(`${CONFIG.cohort.nextCohort} Enrollment`);
    expect(CONFIG.cohort.activeCohortLabel).toBe(CONFIG.cohort.nextCohort);
    expect(CONFIG.cohort.finalCtaKicker).toContain(CONFIG.cohort.nextCohort);
    expect(CONFIG.cohort.finalCtaHeading).toContain(CONFIG.cohort.nextCohort);
    expect(CONFIG.cohort.finalCtaBody).toContain('priority enrollment');
    expect(CONFIG.cohort.finalCtaBody).not.toContain('waitlist');

    const openCohort = createCohortConfig({
      spotsLeft: 4,
      totalSpots: 15,
      date: 'Jan 10',
      fullDate: 'January 10',
      endDate: 'April 10',
      nextCohort: 'Q2 2027',
      enrollmentDeadline: 'Jan 7',
    });
    expect(openCohort.bannerFull).toContain('4 OF 15 SPOTS LEFT');
    expect(openCohort.bannerFull).not.toContain('SOLD OUT');
    expect(openCohort.description).toContain('4 of 15 spots remain');
    expect(openCohort.heroPillLabel).toContain('4/15 Spots');
    expect(openCohort.primaryCtaLabel).toBe('Apply Now');
    expect(openCohort.activeCohortLabel).toBe('January 10');
    expect(openCohort.finalCtaKicker).toContain('4 of 15 Spots Left');
    expect(openCohort.finalCtaHeading).toContain('January 10');
    expect(openCohort.finalCtaBody).not.toContain('priority enrollment');
  });

  it('includes all 4 Apex Ecosystem apps symmetrically, Flame Orange triad, Video Lab chip, canonical Skill Run HOF chip, dual Step 02 links, and direct B2B mailto channels', () => {
    const ids = ECOSYSTEM_APPS.map((a) => a.id);
    expect(ids).toEqual(['hq', 'apw', 'speed', 'skill']);
    expect(CONFIG.brand).toBe('Apex Movement CO');
    expect(CONFIG.links).toEqual(ECOSYSTEM_URLS);
    expect(ECOSYSTEM_APPS[0].name).toBe('APEX MOVEMENT CO');
    expect(ECOSYSTEM_APPS.find((a) => a.id === 'hq')?.accent).toBe('neutral');
    expect(ECOSYSTEM_APPS.find((a) => a.id === 'apw')?.accent).toBe('neutral');
    expect(ECOSYSTEM_APPS.find((a) => a.id === 'speed')?.accent).toBe('orange');
    expect(ECOSYSTEM_APPS.find((a) => a.id === 'skill')?.accent).toBe('blue');
    expect(PORTFOLIO_APPS.find((a) => a.id === 'apw')?.accent).toBe('neutral');
    expect(PORTFOLIO_APPS.find((a) => a.id === 'speed')?.accent).toBe('orange');
    expect(PORTFOLIO_APPS.find((a) => a.id === 'skill')?.accent).toBe('blue');
    expect(ECOSYSTEM_APPS.filter((a) => a.isCurrent)).toHaveLength(1);
    expect(PORTFOLIO_APPS).toHaveLength(3);
    expect(PORTFOLIO_CORE).toHaveLength(3);
    expect(ECOSYSTEM_PATHWAY).toHaveLength(4);
    expect(INQUIRY_CHANNELS.length).toBeGreaterThanOrEqual(5);

    const mailtoChannels = INQUIRY_CHANNELS.filter((c) => c.href.startsWith('mailto:'));
    expect(mailtoChannels.length).toBe(2);
    for (const ch of mailtoChannels) {
      expect(ch.href).toContain('mailto:apexmovement@gmail.com');
      expect(ch.external).toBe(false);
    }

    // Step 02 must link directly to both Speed Run (orange) and Skill Run (blue)
    const competeStep = ECOSYSTEM_PATHWAY.find((s) => s.step === '02');
    expect(competeStep?.links?.map((l) => l.href)).toEqual([
      CONFIG.links.speedRun,
      CONFIG.links.skillRun,
    ]);
    expect(competeStep?.links?.map((l) => l.accent)).toEqual(['orange', 'blue']);

    expect(MISSION_TARGETS).toEqual({
      countries: 100,
      players: 1000,
      spots: 1000,
      clips: 10000,
    });

    for (const app of PORTFOLIO_APPS) {
      expect(app.deepLinks).toHaveLength(4);
      expect(app.statsLine).toBeTruthy();
    }

    const apwPortfolio = PORTFOLIO_APPS.find((a) => a.id === 'apw');
    expect(apwPortfolio?.deepLinks).toEqual([
      { label: 'Players', path: '/players' },
      { label: 'Spot Map', path: '/map' },
      { label: 'Coach Certs', path: '/coaches' },
      { label: 'Hall of Fame', path: '/hof' },
    ]);

    const speedPortfolio = PORTFOLIO_APPS.find((a) => a.id === 'speed');
    expect(speedPortfolio?.deepLinks).toEqual([
      { label: 'Course Map', path: '/courses' },
      { label: 'Stats', path: '/rankings' },
      { label: 'Setters', path: '/setters' },
      { label: 'Video Lab', path: '/lab' },
    ]);

    const skillPortfolio = PORTFOLIO_APPS.find((a) => a.id === 'skill');
    expect(skillPortfolio?.deepLinks).toEqual([
      { label: 'Challenges', path: '/challenges' },
      { label: 'Stats', path: '/rankings' },
      { label: 'Setters', path: '/setters' },
      { label: 'Hall of Fame', path: '/rankings?mode=hof' },
    ]);
  });

  it('enforces APW-009 Level-Up System, APW-023 Free Run rename, SPEED-032/SKILL-053/060 promo & UTM policy, and HQ-017 Safe-Zone / OS theme / security standards', () => {
    const constitution = fs.readFileSync(path.resolve(process.cwd(), 'APEX_ECOSYSTEM.md'), 'utf-8');
    const dataSource = fs.readFileSync(path.resolve(process.cwd(), 'src/data/index.tsx'), 'utf-8');
    expect(constitution).not.toMatch(/\bbelts?\b/i);
    expect(dataSource).not.toMatch(/\bbelts?\b/i);
    expect(constitution).not.toContain('Speed/Skill/Style');
    expect(constitution).not.toContain('**Style:**');
    expect(constitution).not.toContain('lowercase search placeholder rule');
    expect(constitution).not.toContain('<LayoutGrid>');
    expect(constitution).not.toContain('#fe732c');
    expect(dataSource).not.toContain('Speed, Skill, and Style');
    expect(dataSource).not.toContain('Speed, Skill, Style');
    expect(constitution).toContain('Speed/Skill/Free');
    expect(constitution).toContain('Free / Apex Free Run');
    expect(constitution).toContain(
      '**Speed / Apex Speed Run:** Flame Orange (`#f4792f`; dark highlight `#f99b52`, light-mode accessible text/CTA `#d65317`)',
    );
    expect(constitution).toContain(
      '**Skill / Apex Skill Run:** Electric Blue (`#3b82f6`; dark highlight `#60a5fa`, light-mode accessible text/CTA `#1d4ed8`)',
    );
    expect(constitution).toContain(
      '**Free / Apex Free Run:** Electric Violet (`#a855f7`; dark highlight `#c084fc`, light-mode accessible text/CTA `#7e22ce`)',
    );
    expect(constitution).toContain('"search..."');
    expect(constitution).toContain('HOME | MAP | STATS');
    expect(constitution).toContain('UTM_FORWARD_HOSTS');
    expect(constitution).toContain('font-synthesis-weight: none');
    expect(constitution).toContain('**`TEAMS`**');
    expect(constitution).toContain('APEX APPS');
    expect(constitution).toContain('y <= 474px');
    expect(constitution).toContain('canonicalUrl: null');
    expect(constitution).toContain('prefers-color-scheme: light');
    expect(constitution).toContain('color-scheme: light');
    expect(constitution).toContain('react-vendor');
    expect(constitution).toContain('resolveTrustedRequestOrigin');
    expect(constitution).toContain('1–19 ENTRY');
    expect(constitution).toContain(', &');
    expect(constitution).toContain('shouldIncludeFrameAncestorsForHost');
    expect(constitution).toContain('stripPlatformArtifactsPlugin');
    expect(constitution).toContain('StatHintPopout');
    expect(constitution).toContain('boxSizing: "border-box"');
    expect(constitution).toContain('stripped `application/ld+json`');
    expect(constitution).toContain('AlertCircle');
    expect(constitution).toContain('strokeWidth');
    expect(constitution).toContain('resolveRegionalWorldView');
    expect(constitution).toContain('ALLOWED_OG_QUERY_KEYS');
    expect(constitution).toContain('cleanupOutdatedCaches: true');
    expect(constitution).toContain('continue-on-error: true');
    expect(constitution).toContain('ACTIVE_SEASON_YEAR');
    expect(constitution).toContain('DivisionSegmentedControl');
    expect(constitution).toContain('America/Denver');
    expect(dataSource).toContain('Speed, Skill, and Free');
    expect(dataSource).toContain('Speed, Skill, Free, and Setting');
    expect(dataSource).toContain('Facility, Classes, & Private Events');
    expect(dataSource).toContain('Commercial, Stunt, Media, & Partnerships');
    expect(dataSource).toContain('LVL 1–100 · Timed Courses · LQ Math · Video Lab');
    expect(constitution).toContain('Level-Up System');
    expect(dataSource).toContain('Level-Up System');
    expect(constitution).toContain('Apex Movement CO');
    expect(constitution).toContain('#f4792f');
    expect(constitution).toContain('#3b82f6');
    expect(constitution).toContain('#a855f7');
    expect(constitution).toContain('Personal Profiles Are Strictly Free-Only');
    expect(constitution).toContain('utm_source=');
  });

  it('has valid positive numeric fields in build-time ecosystem-stats.json', () => {
    expect(ECOSYSTEM_STATS.apw.players).toBeGreaterThan(0);
    expect(ECOSYSTEM_STATS.apw.spots).toBeGreaterThan(0);
    expect(ECOSYSTEM_STATS.speed.courses).toBeGreaterThan(0);
    expect(ECOSYSTEM_STATS.skill.challenges).toBeGreaterThan(0);
  });
});

describe('Coach static data, self-hosted WOFF2 fonts & repo asset hygiene', () => {
  it('keeps alumni URLs, roles, outcome tracks, enrollment steps, and assistant coach dimensions valid', () => {
    expect(COACH_ALUMNI.length).toBe(32);
    for (const alum of COACH_ALUMNI) {
      expect(alum.url).toMatch(/^https:\/\//);
      expect(alum.role.trim().length).toBeGreaterThan(3);
      if (alum.metric.toLowerCase().includes('youtube')) {
        expect(alum.url).toContain('youtube.com');
      }
      if (alum.metric.toLowerCase().includes('instagram')) {
        expect(alum.url).toContain('instagram.com');
      }
    }

    expect(COACH_OUTCOME_TRACKS).toHaveLength(3);
    expect(COHORT_COMMITMENT_SPECS).toHaveLength(4);
    expect(ENROLLMENT_STEPS).toHaveLength(3);

    expect(ASSISTANT_COACHES).toHaveLength(3);
    for (const coach of ASSISTANT_COACHES) {
      expect(coach.url).toMatch(/^https:\/\//);
      expect(coach.handle.length).toBeGreaterThan(0);
      expect(coach.width).toBeGreaterThan(0);
      expect(coach.height).toBeGreaterThan(0);
    }
  });

  it('enforces clean assets, self-hosted WOFF2 fonts, prerender CSP/stubs, body portals, color-scheme, and mobile GPU blur diet', () => {
    expect(PROGRAM_MODULES.filter((m) => m.track === 'coaching')).toHaveLength(3);
    expect(PROGRAM_MODULES.filter((m) => m.track === 'business')).toHaveLength(3);
    expect(COACH_FAQS.length).toBeGreaterThanOrEqual(10);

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

    const indexCss = fs.readFileSync(path.join(rootDir, 'src/index.css'), 'utf-8');
    expect(indexCss).toContain('unicode-range:');
    expect(indexCss).toContain('/fonts/inter-latin-ext.woff2');
    expect(indexCss).toContain('/fonts/space-grotesk-latin-ext.woff2');
    expect(indexCss).toContain('/fonts/jetbrains-mono-latin-ext.woff2');
    expect(indexCss).toContain('font-synthesis-weight: none;');
    expect(indexCss).toContain(
      '--font-display: "Space Grotesk", "Inter", ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji"',
    );
    expect(indexCss).toContain('font-size: 1rem;');
    expect(indexCss).toContain('color-scheme: light;');
    expect(indexCss).toContain('color-scheme: dark;');

    // Dedicated square favicon, touch icon, and Organization logo
    const expectedSquareIcons: Array<[string, number]> = [
      ['favicon-32x32.png', 32],
      ['apple-touch-icon.png', 180],
      ['logo-512.png', 512],
    ];
    for (const [iconFile, dim] of expectedSquareIcons) {
      const buf = fs.readFileSync(path.join(publicDir, iconFile));
      expect(buf.subarray(0, 8)).toEqual(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      );
      expect(buf.readUInt32BE(16)).toBe(dim);
      expect(buf.readUInt32BE(20)).toBe(dim);
    }

    for (const coach of ASSISTANT_COACHES) {
      expect(coach.image).toMatch(/^\/[a-z0-9-]+\.webp$/);
      expect(fs.existsSync(path.join(publicDir, coach.image.replace(/^\/+/, '')))).toBe(true);
    }
    expect(fs.existsSync(path.join(publicDir, 'ryanford.webp'))).toBe(true);
    expect(fs.statSync(path.join(publicDir, 'autumn.webp')).size).toBeLessThan(80_000);

    expect(HERO_CLIPS).toHaveLength(3);
    for (const clip of HERO_CLIPS) {
      expect(clip.mp4).toMatch(/^\/media\/apex-hero-\d+\.mp4$/);
      expect(clip.poster).toMatch(/^\/media\/apex-hero-\d+\.webp$/);
      expect(clip.fallbackGif).toMatch(/^https:\/\/assets\.skool\.com\/.+\.gif$/);
      const posterPath = path.join(publicDir, clip.poster.replace(/^\/+/, ''));
      const mp4Path = path.join(publicDir, clip.mp4.replace(/^\/+/, ''));
      expect(fs.existsSync(posterPath)).toBe(true);
      expect(fs.existsSync(mp4Path)).toBe(true);
      expect(fs.statSync(posterPath).size).toBeGreaterThan(15_000);
      expect(fs.statSync(mp4Path).size).toBeLessThan(850_000);
    }

    // Repo & CSP hygiene guards
    expect(fs.existsSync(path.join(publicDir, 'apex-brick-logo-blur.webp'))).toBe(false);

    const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf-8');
    expect(indexHtml).not.toContain('media="print"');
    expect(indexHtml).not.toContain('onload=');
    expect(indexHtml).not.toContain('fonts.googleapis.com');
    expect(indexHtml).toContain('/fonts/space-grotesk-latin.woff2');
    expect(indexHtml).toContain('/fonts/inter-latin.woff2');
    expect(indexHtml).toContain('/fonts/jetbrains-mono-latin.woff2');
    expect(indexHtml).toContain('/favicon-32x32.png');
    expect(indexHtml).toContain('/apple-touch-icon.png');
    expect(indexHtml).toContain('params.delete("theme")');
    expect(indexHtml).toContain('window.history.replaceState(window.history.state,');
    expect(indexHtml).not.toContain('window.history.replaceState(null,');
    expect(indexHtml).toContain('apex_hq_utm_v1');
    expect(indexHtml).toContain('prefers-color-scheme: light');
    expect(indexHtml).toContain('document.documentElement.style.colorScheme');
    expect(indexHtml).toContain(`og-home.png?v=${OG_IMAGE_CACHE_BUST}`);
    expect(indexHtml).toContain('"JetBrains Mono"');

    const modalHookSource = fs.readFileSync(
      path.join(rootDir, 'src/hooks/useModalBehavior.ts'),
      'utf-8',
    );
    expect(modalHookSource).toContain('if (preventDismissRef.current)');
    expect(modalHookSource).toContain('onPreventedDismissRef.current?.()');
    expect(modalHookSource).toContain('delete next.key;');
    expect(modalHookSource).toContain('getClientRects()');

    const swipeSheetSource = fs.readFileSync(
      path.join(rootDir, 'src/hooks/useSwipeSheet.ts'),
      'utf-8',
    );
    expect(swipeSheetSource).toContain("e.pointerType === 'mouse' || !e.isPrimary");
    expect(swipeSheetSource).toContain('if (!enabled)');
    expect(swipeSheetSource).toContain('isInsideNestedActiveScroller');
    expect(swipeSheetSource).toContain('pre, code, [data-no-swipe]');

    const rootLayoutSource = fs.readFileSync(
      path.join(rootDir, 'src/layouts/RootLayout.tsx'),
      'utf-8',
    );
    expect(rootLayoutSource).toContain('lastScrollY = window.scrollY;');
    expect(rootLayoutSource).toContain('if (pendingTrailing)');
    expect(rootLayoutSource).toContain('MutationObserver');

    const seoSource = fs.readFileSync(path.join(rootDir, 'src/components/SEO.tsx'), 'utf-8');
    expect(seoSource).toContain('stripDocumentJsonLd(document)');

    const errorBoundarySource = fs.readFileSync(
      path.join(rootDir, 'src/components/ErrorBoundary.tsx'),
      'utf-8',
    );
    expect(errorBoundarySource).toContain('AlertCircle');
    expect(errorBoundarySource).not.toContain('AlertTriangle');
    expect(errorBoundarySource).toContain('strokeWidth={1.75}');
    expect(errorBoundarySource).toContain('fullScreen');

    const appSource = fs.readFileSync(path.join(rootDir, 'src/App.tsx'), 'utf-8');
    expect(appSource).toContain('<ErrorBoundary fullScreen>');

    const navSource = fs.readFileSync(path.join(rootDir, 'src/components/Navigation.tsx'), 'utf-8');
    expect(navSource).not.toMatch(/(?<![:-])backdrop-blur-/);
    expect(navSource).not.toContain("window.setTimeout(() => openModal('inquiries')");
    expect(navSource).not.toContain('#fe732c');
    expect(navSource).toContain('buildOverlayHistoryState');
    expect(navSource).toContain('queueMicrotask');
    expect(navSource).toContain('createPortal(');

    const homeSource = fs.readFileSync(path.join(rootDir, 'src/pages/Home.tsx'), 'utf-8');
    expect(homeSource).not.toContain('#fe732c');
    expect(homeSource).not.toContain('sm:min-h-[38px]');
    expect(homeSource).not.toContain('sm:min-h-[36px]');
    expect(homeSource).toContain('Projects, Media, &amp; Partnerships');

    const footerSource = fs.readFileSync(path.join(rootDir, 'src/components/Footer.tsx'), 'utf-8');
    expect(footerSource).toContain('Projects, Media, & Inquiries');

    const coachSource = fs.readFileSync(path.join(rootDir, 'src/pages/Coach.tsx'), 'utf-8');
    expect(coachSource).not.toMatch(/(?<![:-])backdrop-blur-/);
    expect(coachSource).not.toContain('min-h-[40px]');

    const modalShellSource = fs.readFileSync(
      path.join(rootDir, 'src/components/ModalShell.tsx'),
      'utf-8',
    );
    expect(modalShellSource).not.toMatch(/(?<![:-])backdrop-blur-/);
    expect(modalShellSource).toContain('aria-labelledby={titleId}');
    expect(modalShellSource).toContain('preventDismiss');
    expect(modalShellSource).toContain('onPreventedDismiss');
    expect(modalShellSource).toContain('createPortal(modalNode, document.body)');
    expect(modalShellSource).toContain('Share');
    expect(modalShellSource).not.toContain('Link2');
    expect(modalShellSource).toContain('strokeWidth={2.5}');

    // Ensure retired Lucide icons (ExternalLink, Share2, ShieldAlert, Sparkles) never creep back into src/
    const walkTsx = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) return entry.name === '__tests__' ? [] : walkTsx(full);
        return /\.(ts|tsx)$/.test(entry.name) ? [full] : [];
      });
    for (const file of walkTsx(path.join(rootDir, 'src'))) {
      const content = fs.readFileSync(file, 'utf-8');
      const lucideImport = content.match(/import\s*\{([^}]+)\}\s*from\s*['"]lucide-react['"]/);
      if (lucideImport) {
        expect(lucideImport[1]).not.toMatch(/\b(ExternalLink|Share2|ShieldAlert|Sparkles)\b/);
      }
    }

    const viteConfigSource = fs.readFileSync(path.join(rootDir, 'vite.config.ts'), 'utf-8');
    expect(viteConfigSource).toContain('stripPlatformArtifactsPlugin');
    expect(viteConfigSource).toContain('allowedHosts: true');
    expect(viteConfigSource).toContain('manualChunks(id)');
    expect(viteConfigSource).toContain("return 'react-vendor'");

    const pkgJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf-8'));
    expect(pkgJson.dependencies['react-helmet-async']).toBeUndefined();
    expect(pkgJson.dependencies['@tailwindcss/vite']).toBeUndefined();
    expect(pkgJson.dependencies['@vitejs/plugin-react']).toBeUndefined();
    expect(pkgJson.engines?.node).toBe('>=22.18.0');
    expect(pkgJson.scripts?.build).toContain('npm run typecheck');
    expect(pkgJson.scripts?.pretest).toContain('public/assets/aistudio');

    const gitignore = fs.readFileSync(path.join(rootDir, '.gitignore'), 'utf-8');
    expect(gitignore).toContain('public/assets/aistudio/');
    expect(gitignore).toContain('bun.lock');
    expect(gitignore).toContain('bun.lockb');
    expect(fs.existsSync(path.join(rootDir, 'bun.lock'))).toBe(false);
    expect(fs.existsSync(path.join(rootDir, 'bun.lockb'))).toBe(false);
    expect(fs.existsSync(path.join(publicDir, 'assets', 'aistudio'))).toBe(false);

    const assertCspPrecedesScripts = (html: string) => {
      const cspIdx = html.indexOf('http-equiv="Content-Security-Policy"');
      const scriptIdx = html.indexOf('<script');
      expect(cspIdx).toBeGreaterThan(0);
      expect(scriptIdx).toBeGreaterThan(cspIdx);
    };

    const distDir = path.resolve(rootDir, 'dist');
    if (fs.existsSync(distDir)) {
      expect(fs.existsSync(path.join(distDir, 'assets', 'aistudio'))).toBe(false);
      const distIndex = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
      assertCspPrecedesScripts(distIndex);
      const lcpPreloadIdx = distIndex.indexOf('href="/media/apex-hero-1.webp"');
      const firstScriptIdx = distIndex.indexOf('<script');
      expect(lcpPreloadIdx).toBeGreaterThan(0);
      expect(lcpPreloadIdx).toBeLessThan(firstScriptIdx);
      expect(distIndex).toContain("script-src 'self' 'sha256-");
      expect(distIndex).toContain(`og-home.png?v=${OG_IMAGE_CACHE_BUST}`);
      expect(distIndex).toContain('Move better in the real world.');
      expect(distIndex).toContain('Open parkour platforms');

      const distCoach = fs.readFileSync(path.join(distDir, 'coach', 'index.html'), 'utf-8');
      assertCspPrecedesScripts(distCoach);
      expect(distCoach).toContain('property="og:title" content="Apex Method Coach Mentorship"');
      expect(distCoach).toContain(`og-coach.png?v=${OG_IMAGE_CACHE_BUST}`);
      expect(distCoach).toContain('Turn your parkour skills into scalable coaching');
      expect(distCoach).toContain('Inside the 3-month program');
      expect(distCoach).not.toContain('aria-label="Loading page"');

      const dist404 = fs.readFileSync(path.join(distDir, '404.html'), 'utf-8');
      assertCspPrecedesScripts(dist404);
      expect(dist404).toContain('<title>Page Not Found | Apex Movement</title>');
      expect(dist404).toContain('<div id="root"></div>');
      expect(dist404).not.toContain('rel="canonical"');
      expect(dist404).not.toContain('property="og:url"');
      expect(dist404).not.toContain('name="twitter:url"');
      expect(dist404).not.toContain('application/ld+json');
      expect(dist404).toContain(
        `property="og:title" content="${ROUTES_SEO.home.fullTitle.replace(/&/g, '&amp;')}"`,
      );

      for (const alias of STATIC_REDIRECT_ROUTES) {
        const stubPath = path.join(distDir, alias.fromPath, 'index.html');
        expect(fs.existsSync(stubPath)).toBe(true);
        const stubHtml = fs.readFileSync(stubPath, 'utf-8');
        assertCspPrecedesScripts(stubHtml);
        expect(stubHtml).toContain('window.location.replace');
      }
    }
  });

  it('renders deterministic static SSR HTML for / and /coach without Suspense placeholders or video src leaks', () => {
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
    expect(homeSsr).toContain('Join Skool');
    expect(homeSsr).toContain('/media/apex-hero-1.webp');
    expect(homeSsr).not.toContain('src="/media/apex-hero-1.mp4"');

    expect(coachSsr).toContain('Turn your parkour skills into scalable coaching');
    expect(coachSsr).toContain('3–4 hrs/week');
    expect(coachSsr).toContain('Gym Owners &amp; Directors');
    expect(coachSsr).not.toContain('aria-label="Loading page"');
  });
});
