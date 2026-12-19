import type {
  EcosystemStatsSnapshot,
  FaqItem,
  GlobalModalType,
  UtmKey,
  UtmParams,
} from '../types';

export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'apex_hq_theme_v1';
export const UTM_STORAGE_KEY = 'apex_hq_utm_v1';
export const SITE_ORIGIN = 'https://apexmovement.co';
export const OG_IMAGE_CACHE_BUST = 'v4';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-home.png?v=${OG_IMAGE_CACHE_BUST}`;
export const COACH_OG_IMAGE = `${SITE_ORIGIN}/og-coach.png?v=${OG_IMAGE_CACHE_BUST}`;

export const UTM_KEYS: readonly UtmKey[] = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
] as const;

export const MISSION_TARGETS = {
  countries: 100,
  players: 1000,
  spots: 1000,
  clips: 10000,
} as const;

export const GLOBAL_MODAL_KEYS: readonly GlobalModalType[] = [
  'about',
  'inquiries',
  'privacy',
  'terms',
] as const;

export function isGlobalModalType(value: string | null | undefined): value is GlobalModalType {
  return Boolean(value && (GLOBAL_MODAL_KEYS as readonly string[]).includes(value));
}

export const ECOSYSTEM_URLS = {
  hq: SITE_ORIGIN,
  apw: 'https://ryanmford.github.io/apexparkourworld',
  speedRun: 'https://apexspeedrun.com',
  skillRun: 'https://apexskillrun.com',
  denver: 'https://apexdenver.com',
} as const;

export const CANONICAL_SAME_AS = [
  'https://instagram.com/apexmovement',
  'https://youtube.com/apexmovement',
  'https://x.com/apexmvmnt',
  ECOSYSTEM_URLS.speedRun,
  ECOSYSTEM_URLS.skillRun,
  ECOSYSTEM_URLS.apw,
  ECOSYSTEM_URLS.denver,
];

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

export function isSaveDataEnabled(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  return Boolean(conn?.saveData);
}

export function isSlowConnection(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return (
    conn.effectiveType === 'slow-2g' ||
    conn.effectiveType === '2g' ||
    conn.effectiveType === '3g'
  );
}

export function scrollToTopSafe(): void {
  if (typeof window === 'undefined') return;
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });
}

export function scrollIntoViewSafe(element: HTMLElement | null): void {
  if (!element) return;
  element.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });
}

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

export function syncThemeDom(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) {
    meta.content = theme === 'dark' ? '#030303' : '#fafafa';
  }
}

export function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const param = new URLSearchParams(window.location.search).get('theme');
    if (param === 'light' || param === 'dark') {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, param);
      } catch {
        // Ignore storage access errors in restricted contexts
      }
      return param;
    }
  } catch {
    // Ignore URL parsing errors
  }
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: light)').matches
  ) {
    return 'light';
  }
  return 'dark';
}

export function extractUtmParams(search: string): UtmParams {
  const result: UtmParams = {};
  if (!search) return result;
  try {
    const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
    for (const key of UTM_KEYS) {
      const raw = params.get(key)?.trim();
      if (raw && raw.length <= 128) {
        result[key] = raw;
      }
    }
  } catch {
    // Ignore malformed query strings
  }
  return result;
}

export function captureSessionUtms(): UtmParams {
  if (typeof window === 'undefined') return {};
  let stored: UtmParams = {};
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (
        parsed &&
        typeof parsed === 'object' &&
        typeof parsed.utm_source === 'string' &&
        parsed.utm_source.trim().length > 0
      ) {
        for (const key of UTM_KEYS) {
          const val = parsed[key];
          if (typeof val === 'string' && val.trim().length > 0 && val.length <= 128) {
            stored[key] = val.trim();
          }
        }
      }
    }
  } catch {
    stored = {};
  }

  const incoming = extractUtmParams(window.location.search);
  if (Object.keys(incoming).length > 0) {
    let merged: UtmParams | null = null;
    if (incoming.utm_source) {
      merged =
        stored.utm_source === incoming.utm_source ? { ...stored, ...incoming } : { ...incoming };
    } else if (stored.utm_source) {
      merged = { ...stored, ...incoming };
    }
    if (merged && merged.utm_source) {
      try {
        window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
      } catch {
        // Ignore storage access errors
      }
      return merged;
    }
  }

  return stored;
}

export function buildSisterAppUrl(
  baseUrl: string,
  options?: { path?: string; theme?: ThemeMode },
): string {
  const hashIdx = baseUrl.indexOf('#');
  const rawBase = hashIdx >= 0 ? baseUrl.slice(0, hashIdx) : baseUrl;
  let hashFragment = hashIdx >= 0 ? baseUrl.slice(hashIdx) : '';

  const trimmedBase = rawBase.replace(/\/+$/, '');
  let cleanPath = '';
  if (options?.path) {
    const pathHashIdx = options.path.indexOf('#');
    const rawPath = pathHashIdx >= 0 ? options.path.slice(0, pathHashIdx) : options.path;
    if (pathHashIdx >= 0) {
      hashFragment = options.path.slice(pathHashIdx);
    }
    const stripped = rawPath.replace(/^\/+/, '');
    cleanPath = stripped ? `/${stripped}` : '';
  }

  let url = `${trimmedBase}${cleanPath}`;
  if (options?.theme) {
    const sep = url.includes('?') ? '&' : '?';
    url = `${url}${sep}theme=${options.theme}`;
  }
  return `${url}${hashFragment}`;
}

const SISTER_WEB_APP_ROOTS = [
  ECOSYSTEM_URLS.hq,
  ECOSYSTEM_URLS.apw,
  ECOSYSTEM_URLS.speedRun,
  ECOSYSTEM_URLS.skillRun,
] as const;

export function isSisterWebAppUrl(rawUrl: string): boolean {
  if (!rawUrl) return false;
  try {
    const target = new URL(rawUrl);
    const targetHost = target.hostname.toLowerCase().replace(/^www\./, '');
    const targetPath = target.pathname.replace(/\/+$/, '');
    return SISTER_WEB_APP_ROOTS.some((root) => {
      const base = new URL(root);
      const baseHost = base.hostname.toLowerCase().replace(/^www\./, '');
      const basePath = base.pathname.replace(/\/+$/, '');
      if (targetHost !== baseHost) return false;
      if (!basePath) return true;
      return targetPath === basePath || targetPath.startsWith(`${basePath}/`);
    });
  } catch {
    return false;
  }
}

export const UTM_FORWARD_HOSTS: ReadonlySet<string> = new Set([
  'apexmovement.co',
  'apexmovement.com',
  'shop.apexmovement.com',
  'apexmovement.substack.com',
  'apexdenver.com',
  'apexspeedrun.com',
  'apexskillrun.com',
  'apexparkourworld.com',
  'ryanmford.github.io',
  'skool.com',
  'calendly.com',
]);

export function isUtmForwardHost(rawUrl: string): boolean {
  if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) return false;
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'ryanmford.github.io') {
      const cleanPath = parsed.pathname.replace(/\/+$/, '');
      return cleanPath === '/apexparkourworld' || cleanPath.startsWith('/apexparkourworld/');
    }
    return UTM_FORWARD_HOSTS.has(host);
  } catch {
    return false;
  }
}

/**
 * Preserves full-funnel external UTM attribution across sister apps and allowlisted outbound
 * conversions (Calendly, Skool, Shop, Substack, Apex Denver) while leaving third-party social
 * links (Instagram, YouTube, X) untouched. Direct visits navigating to one of the 4 sister web
 * apps pass only `?theme=` without polluting the destination address bar with synthetic
 * self-referral UTMs unless `stampDefaultUtms: true` is explicitly requested.
 */
export function buildTrackedUrl(
  baseUrl: string,
  options?: {
    path?: string;
    theme?: ThemeMode;
    placement?: string;
    campaign?: string;
    sessionUtms?: UtmParams;
    stampDefaultUtms?: boolean;
  },
): string {
  if (!baseUrl || /^(mailto:|tel:|javascript:)/i.test(baseUrl)) {
    return baseUrl;
  }

  const stepped =
    options?.path || options?.theme
      ? buildSisterAppUrl(baseUrl, { path: options.path, theme: options.theme })
      : baseUrl;

  if (!isUtmForwardHost(stepped)) {
    return stepped;
  }

  const sessionUtms = options?.sessionUtms;
  const hasUpstreamSource = Boolean(sessionUtms?.utm_source);
  const shouldStampDefaults = Boolean(
    options?.placement && (options.stampDefaultUtms ?? !isSisterWebAppUrl(stepped)),
  );

  if (!hasUpstreamSource && !shouldStampDefaults) {
    return stepped;
  }

  try {
    const parsed = new URL(stepped);
    const setIfMissing = (key: string, value: string | undefined) => {
      if (value && !parsed.searchParams.has(key)) {
        parsed.searchParams.set(key, value);
      }
    };

    if (sessionUtms?.utm_source) {
      setIfMissing('utm_source', sessionUtms.utm_source);
      setIfMissing('utm_medium', sessionUtms.utm_medium || 'referral');
      setIfMissing('utm_campaign', sessionUtms.utm_campaign || options?.campaign);
      setIfMissing('utm_term', sessionUtms.utm_term);
      setIfMissing('utm_content', options?.placement || sessionUtms.utm_content);
    } else if (options?.placement && shouldStampDefaults) {
      setIfMissing('utm_source', 'apexmovement_hq');
      setIfMissing('utm_medium', 'website');
      setIfMissing('utm_campaign', options.campaign || 'hq_hub');
      setIfMissing('utm_content', options.placement);
    }

    return parsed.toString();
  } catch {
    return stepped;
  }
}

function copyViaExecCommandSync(text: string): boolean {
  if (typeof document === 'undefined' || !document.body) return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return Boolean(ok);
  } catch {
    return false;
  }
}

export async function shareOrCopyUrl(options: {
  title: string;
  url: string;
  preferNativeShare?: boolean;
  syncFirst?: boolean;
}): Promise<'shared' | 'copied' | null> {
  const { title, url, syncFirst = false } = options;
  if (!url) return null;

  const useNative =
    !syncFirst &&
    (options.preferNativeShare ??
      (typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(pointer: coarse)').matches));

  if (useNative && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, url });
      return 'shared';
    } catch (err) {
      if (err && typeof err === 'object' && 'name' in err && err.name === 'AbortError') {
        return null;
      }
      // Fall through to clipboard copy on non-abort share error
    }
  }

  if (syncFirst && copyViaExecCommandSync(url)) {
    return 'copied';
  }

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return 'copied';
    }
  } catch {
    // Fall through to legacy textarea copy fallback
  }

  if (!syncFirst && copyViaExecCommandSync(url)) {
    return 'copied';
  }

  return null;
}

export interface RouteSeoMeta {
  route: string;
  title: string;
  fullTitle: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  canonicalUrl: string | null;
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageAlt: string;
  robots?: string;
}

const HOME_DESCRIPTION =
  'Principle-based parkour coaching, USPK-accredited mentorship, and open global progression platforms across Apex Parkour World, Speed Run, and Skill Run.';

export const ROUTES_SEO: Record<'home' | 'coach' | 'notFound', RouteSeoMeta> = {
  home: {
    route: '/',
    title: 'Apex Movement — Parkour Coaching & Global Ecosystem',
    fullTitle: 'Apex Movement — Parkour Coaching & Global Ecosystem',
    description: HOME_DESCRIPTION,
    canonicalUrl: `${SITE_ORIGIN}/`,
    image: DEFAULT_OG_IMAGE,
    imageWidth: 1200,
    imageHeight: 630,
    imageAlt: 'Apex Movement — Global parkour coaching collective and open progression ecosystem',
  },
  coach: {
    route: '/coach',
    title: 'Apex Method Coach Mentorship',
    fullTitle: 'Apex Method Coach Mentorship | Apex Movement',
    ogTitle: 'Apex Method Coach Mentorship',
    description:
      'Turn parkour craft into scalable coaching systems and income. Apply for the 3-month USPK-accredited Apex Method Mentorship cohort.',
    canonicalUrl: `${SITE_ORIGIN}/coach`,
    image: COACH_OG_IMAGE,
    imageWidth: 1200,
    imageHeight: 630,
    imageAlt: 'Apex Method Parkour Coaching Mentorship — 3-month cohort and USPK certification',
  },
  notFound: {
    route: '/404',
    title: 'Page Not Found',
    fullTitle: 'Page Not Found | Apex Movement',
    description: 'The requested Apex Movement page could not be found.',
    ogTitle: 'Apex Movement — Parkour Coaching & Global Ecosystem',
    ogDescription: HOME_DESCRIPTION,
    canonicalUrl: null,
    image: DEFAULT_OG_IMAGE,
    imageWidth: 1200,
    imageHeight: 630,
    imageAlt: 'Apex Movement — Global parkour coaching collective and open progression ecosystem',
    robots: 'noindex, nofollow',
  },
};

export interface StaticRedirectAlias {
  fromPath: string;
  to: string;
  seoKey: 'home' | 'coach';
}

export const STATIC_REDIRECT_ROUTES: readonly StaticRedirectAlias[] = [
  { fromPath: 'home', to: '/', seoKey: 'home' },
  { fromPath: 'apply', to: '/coach', seoKey: 'coach' },
  { fromPath: 'mentorship', to: '/coach', seoKey: 'coach' },
  { fromPath: 'certifications', to: '/coach', seoKey: 'coach' },
  { fromPath: 'inquiries', to: '/?modal=inquiries', seoKey: 'home' },
  { fromPath: 'contact', to: '/?modal=inquiries', seoKey: 'home' },
] as const;

export function buildOrganizationJsonLd(sameAs: string[], origin = SITE_ORIGIN) {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Apex Movement',
    url: `${cleanOrigin}/`,
    foundingDate: '2009',
    description: ROUTES_SEO.home.description,
    logo: `${cleanOrigin}/logo-512.png`,
    sameAs,
  };
}

export function buildWebSiteJsonLd(origin = SITE_ORIGIN) {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Apex Movement',
    url: `${cleanOrigin}/`,
    description: ROUTES_SEO.home.description,
    publisher: {
      '@type': 'Organization',
      name: 'Apex Movement',
      url: `${cleanOrigin}/`,
    },
  };
}

export function buildEcosystemItemListJsonLd(origin = SITE_ORIGIN) {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Apex Movement Ecosystem',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        item: {
          '@type': 'WebApplication',
          name: 'Apex Parkour World',
          url: ECOSYSTEM_URLS.apw,
          applicationCategory: 'SportsApplication',
          operatingSystem: 'All',
          description:
            'Open parkour progression record tracking the Level-Up System (0–100+), spot map, Foundations proofs, and 4-track coaching certifications.',
        },
      },
      {
        '@type': 'ListItem',
        position: 2,
        item: {
          '@type': 'WebApplication',
          name: 'Apex Speed Run',
          url: ECOSYSTEM_URLS.speedRun,
          applicationCategory: 'SportsApplication',
          operatingSystem: 'All',
          description:
            'Global speed parkour league featuring standardized LVL 1–100 outdoor time trials, Locomotive Quotient rankings, ASR Video Lab, and an interactive world course map.',
        },
      },
      {
        '@type': 'ListItem',
        position: 3,
        item: {
          '@type': 'WebApplication',
          name: 'Apex Skill Run',
          url: ECOSYSTEM_URLS.skillRun,
          applicationCategory: 'SportsApplication',
          operatingSystem: 'All',
          description:
            'Technical parkour skill league with LVL 1–100 difficulty challenges, verified video sends, and community course setters.',
        },
      },
      {
        '@type': 'ListItem',
        position: 4,
        item: {
          '@type': 'Course',
          name: 'Apex Method Coach Mentorship',
          url: `${cleanOrigin}/coach`,
          description: ROUTES_SEO.coach.description,
        },
      },
      {
        '@type': 'ListItem',
        position: 5,
        item: {
          '@type': 'SportsActivityLocation',
          name: 'Apex Denver',
          url: ECOSYSTEM_URLS.denver,
          description:
            'The original Apex parkour training facility established in 2009 in Denver, Colorado.',
        },
      },
    ],
  };
}

export function buildCourseJsonLd(description: string, url: string, origin = SITE_ORIGIN) {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: 'Apex Method Parkour Coaching Mentorship',
    description,
    provider: {
      '@type': 'Organization',
      name: 'Apex Movement',
      sameAs: `${cleanOrigin}/`,
    },
    url,
  };
}

export function buildFaqPageJsonLd(faqs: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}
