import type { FaqItem } from '../types';
import { ECOSYSTEM_URLS, SITE_ORIGIN } from './urls';

export const OG_IMAGE_CACHE_BUST = 'v6';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-home.png?v=${OG_IMAGE_CACHE_BUST}`;
export const COACH_OG_IMAGE = `${SITE_ORIGIN}/og-coach.png?v=${OG_IMAGE_CACHE_BUST}`;

export const CANONICAL_SAME_AS = [
  'https://instagram.com/apexmovement',
  'https://youtube.com/apexmovement',
  'https://x.com/apexmvmnt',
  ECOSYSTEM_URLS.speedRun,
  ECOSYSTEM_URLS.skillRun,
  ECOSYSTEM_URLS.apw,
  ECOSYSTEM_URLS.denver,
];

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

export function buildRouteJsonLd(
  route: 'home' | 'coach' | 'notFound',
  options?: { faqs?: FaqItem[]; origin?: string },
): object[] {
  const origin = (options?.origin || SITE_ORIGIN).replace(/\/+$/, '');
  if (route === 'notFound') return [];
  const org = buildOrganizationJsonLd(CANONICAL_SAME_AS, origin);
  if (route === 'coach') {
    const schemas: object[] = [
      org,
      buildCourseJsonLd(ROUTES_SEO.coach.description, `${origin}/coach`, origin),
    ];
    if (options?.faqs && options.faqs.length > 0) {
      schemas.push(buildFaqPageJsonLd(options.faqs));
    }
    return schemas;
  }
  return [org, buildWebSiteJsonLd(origin), buildEcosystemItemListJsonLd(origin)];
}
