export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'apex_hq_theme_v1';
export const SITE_ORIGIN = 'https://apexmovement.co';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/apex-brick-logo-blur.jpg`;

export const CANONICAL_SAME_AS = [
  'https://instagram.com/apexmovement',
  'https://youtube.com/apexmovement',
  'https://x.com/apexmvmnt',
  'https://apexspeedrun.com',
  'https://apexskillrun.com',
  'https://ryanmford.github.io/apexparkourworld',
  'https://apexdenver.com',
];

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function syncThemeDom(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) {
    meta.content = theme === 'dark' ? '#030303' : '#fafafa';
  }
}

export function getInitialTheme(): ThemeMode {
  try {
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location.search).get('theme');
      if (param === 'light' || param === 'dark') {
        localStorage.setItem(THEME_STORAGE_KEY, param);
        return param;
      }
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return 'dark';
}

export function buildSisterAppUrl(
  baseUrl: string,
  options?: { path?: string; theme?: ThemeMode },
): string {
  const trimmedBase = baseUrl.replace(/\/+$/, '');
  const cleanPath = options?.path ? `/${options.path.replace(/^\/+/, '')}` : '';
  const url = `${trimmedBase}${cleanPath}`;
  if (options?.theme) {
    const sep = url.includes('?') ? '&' : '?';
    return `${url}${sep}theme=${options.theme}`;
  }
  return url;
}

export interface RouteSeoMeta {
  route: string;
  title: string;
  fullTitle: string;
  description: string;
  canonicalUrl: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageAlt: string;
}

export const ROUTES_SEO: Record<'home' | 'coach', RouteSeoMeta> = {
  home: {
    route: '/',
    title: 'Apex Movement',
    fullTitle: 'Apex Movement',
    description:
      "Apex Movement: The world's leading parkour coaching collective. Physics-based training protocols and biomechanical analysis.",
    canonicalUrl: `${SITE_ORIGIN}/`,
    image: DEFAULT_OG_IMAGE,
    imageWidth: 826,
    imageHeight: 826,
    imageAlt: 'Apex Movement — Global parkour coaching collective and ecosystem',
  },
  coach: {
    route: '/coach',
    title: 'The Educational Parkour Coach',
    fullTitle: 'The Educational Parkour Coach | Apex Movement',
    description:
      'Turn your parkour skills into scalable coaching systems, brands, & income. Apply for the 3-month Apex Method Mentorship.',
    canonicalUrl: `${SITE_ORIGIN}/coach`,
    image: DEFAULT_OG_IMAGE,
    imageWidth: 826,
    imageHeight: 826,
    imageAlt: 'Apex Method Parkour Coaching Mentorship',
  },
};

export function buildOrganizationJsonLd(sameAs: string[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Apex Movement',
    url: `${SITE_ORIGIN}/`,
    description: ROUTES_SEO.home.description,
    logo: `${SITE_ORIGIN}/apexlogo.png`,
    sameAs,
  };
}

export function buildCourseJsonLd(description: string, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: 'Apex Method Parkour Coaching Mentorship',
    description,
    provider: {
      '@type': 'Organization',
      name: 'Apex Movement',
      sameAs: `${SITE_ORIGIN}/`,
    },
    url,
  };
}
