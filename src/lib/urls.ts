import type { UtmKey, UtmParams } from '../types';
import type { ThemeMode } from './theme';

export const SITE_ORIGIN = 'https://apexmovement.co';
export const UTM_STORAGE_KEY = 'apex_hq_utm_v1';

export const UTM_KEYS: readonly UtmKey[] = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
] as const;

export const ECOSYSTEM_URLS = {
  hq: SITE_ORIGIN,
  apw: 'https://ryanmford.github.io/apexparkourworld',
  speedRun: 'https://apexspeedrun.com',
  skillRun: 'https://apexskillrun.com',
  denver: 'https://apexdenver.com',
} as const;

const SISTER_WEB_APP_ROOTS = [
  ECOSYSTEM_URLS.hq,
  ECOSYSTEM_URLS.apw,
  ECOSYSTEM_URLS.speedRun,
  ECOSYSTEM_URLS.skillRun,
] as const;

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

export type ShareOrCopyOutcome = 'shared' | 'copied' | 'failed' | null;

export async function shareOrCopyUrl(options: {
  title: string;
  url: string;
  preferNativeShare?: boolean;
  syncFirst?: boolean;
}): Promise<ShareOrCopyOutcome> {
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

  return 'failed';
}
