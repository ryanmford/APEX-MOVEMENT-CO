import type { FaqItem } from '../types';

export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'apex_hq_theme_v1';
export const SITE_ORIGIN = 'https://apexmovement.co';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-home.png`;
export const COACH_OG_IMAGE = `${SITE_ORIGIN}/og-coach.png`;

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

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  robots?: string;
}

export const ROUTES_SEO: Record<'home' | 'coach' | 'notFound', RouteSeoMeta> = {
  home: {
    route: '/',
    title: 'Apex Movement — Parkour Coaching & Global Ecosystem',
    fullTitle: 'Apex Movement — Parkour Coaching & Global Ecosystem',
    description:
      'Physics-based parkour coaching, USPK-accredited mentorship, and open global progression platforms across Apex Parkour World, Speed Run, and Skill Run.',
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
    canonicalUrl: `${SITE_ORIGIN}/`,
    image: DEFAULT_OG_IMAGE,
    imageWidth: 1200,
    imageHeight: 630,
    imageAlt: 'Apex Movement',
    robots: 'noindex, follow',
  },
};

export function buildOrganizationJsonLd(sameAs: string[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Apex Movement',
    url: `${SITE_ORIGIN}/`,
    foundingDate: '2009',
    description: ROUTES_SEO.home.description,
    logo: `${SITE_ORIGIN}/apexlogo.png`,
    sameAs,
  };
}

export function buildWebSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Apex Movement',
    url: `${SITE_ORIGIN}/`,
    description: ROUTES_SEO.home.description,
    publisher: {
      '@type': 'Organization',
      name: 'Apex Movement',
      url: `${SITE_ORIGIN}/`,
    },
  };
}

export function buildEcosystemItemListJsonLd() {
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
          url: 'https://ryanmford.github.io/apexparkourworld',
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
          url: 'https://apexspeedrun.com',
          applicationCategory: 'SportsApplication',
          operatingSystem: 'All',
          description:
            'Global speed parkour league featuring standardized outdoor time trials, Locomotive Quotient rankings, and an interactive world course map.',
        },
      },
      {
        '@type': 'ListItem',
        position: 3,
        item: {
          '@type': 'WebApplication',
          name: 'Apex Skill Run',
          url: 'https://apexskillrun.com',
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
          url: `${SITE_ORIGIN}/coach`,
          description: ROUTES_SEO.coach.description,
        },
      },
      {
        '@type': 'ListItem',
        position: 5,
        item: {
          '@type': 'SportsActivityLocation',
          name: 'Apex Denver',
          url: 'https://apexdenver.com',
          description:
            'The original Apex parkour training facility established in 2009 in Denver, Colorado.',
        },
      },
    ],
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
