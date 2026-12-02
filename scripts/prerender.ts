import fs from 'node:fs/promises';
import path from 'node:path';
import {
  ROUTES_SEO,
  SITE_ORIGIN,
  CANONICAL_SAME_AS,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
  buildEcosystemItemListJsonLd,
  buildCourseJsonLd,
  buildFaqPageJsonLd,
  type RouteSeoMeta,
} from '../src/lib/apex-utils';
import { renderHqOgPng } from '../src/lib/hq-og';
import { COACH_FAQS } from '../src/data/coach';
import { CONFIG, ECOSYSTEM_STATS } from '../src/data';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const RESOLVED_ORIGIN = (process.env.SITE_ORIGIN || SITE_ORIGIN).replace(/\/+$/, '');

function withResolvedOrigin(url: string): string {
  return RESOLVED_ORIGIN === SITE_ORIGIN ? url : url.replace(SITE_ORIGIN, RESOLVED_ORIGIN);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectRouteMeta(
  baseHtml: string,
  meta: RouteSeoMeta,
  jsonLdScripts: object[],
  extraHeadTags: string[] = [],
): string {
  let html = baseHtml;
  const canonicalUrl = withResolvedOrigin(meta.canonicalUrl);
  const imageUrl = withResolvedOrigin(meta.image);

  const replaceTag = (pattern: RegExp, replacement: string) => {
    html = pattern.test(html) ? html.replace(pattern, () => replacement) : html;
  };

  replaceTag(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(meta.fullTitle)}</title>`);
  replaceTag(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
  );
  replaceTag(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
  );
  replaceTag(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
  );
  replaceTag(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(meta.fullTitle)}" />`,
  );
  replaceTag(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
  );
  replaceTag(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`,
  );
  replaceTag(
    /<meta\s+property="og:image:width"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:width" content="${meta.imageWidth}" />`,
  );
  replaceTag(
    /<meta\s+property="og:image:height"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:height" content="${meta.imageHeight}" />`,
  );
  replaceTag(
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:alt" content="${escapeHtml(meta.imageAlt)}" />`,
  );
  replaceTag(
    /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:url" content="${escapeHtml(canonicalUrl)}" />`,
  );
  replaceTag(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(meta.fullTitle)}" />`,
  );
  replaceTag(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
  );
  replaceTag(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`,
  );
  replaceTag(
    /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image:alt" content="${escapeHtml(meta.imageAlt)}" />`,
  );

  html = html.replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>\s*/gi, '');
  if (meta.robots) {
    html = html.replace(
      '</head>',
      () => `    <meta name="robots" content="${escapeHtml(meta.robots!)}" />\n  </head>`,
    );
  }

  if (extraHeadTags.length > 0) {
    const extraBlock = extraHeadTags.map((tag) => `    ${tag}`).join('\n');
    html = html.replace('</head>', () => `${extraBlock}\n  </head>`);
  }

  html = html.replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>\s*/gi, '');
  const ldTags = jsonLdScripts
    .map((schema) => `    <script type="application/ld+json">${JSON.stringify(schema)}</script>`)
    .join('\n');

  if (ldTags) {
    html = html.replace('</head>', () => `${ldTags}\n  </head>`);
  }
  return html;
}

function buildSitemapXml(routes: RouteSeoMeta[]): string {
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = routes
    .map(
      (r) =>
        `  <url>\n    <loc>${escapeHtml(withResolvedOrigin(r.canonicalUrl))}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function buildRobotsTxt(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${RESOLVED_ORIGIN}/sitemap.xml\n`;
}

async function run() {
  const indexPath = path.join(DIST_DIR, 'index.html');
  const baseHtml = await fs.readFile(indexPath, 'utf-8');

  const orgSchema = buildOrganizationJsonLd(CANONICAL_SAME_AS, RESOLVED_ORIGIN);

  // Render crisp 1200x630 OpenGraph PNG cards for Home and Coach
  const homeOgPng = renderHqOgPng('home', ECOSYSTEM_STATS, CONFIG.cohort.activeCohortLabel);
  const coachOgPng = renderHqOgPng('coach', ECOSYSTEM_STATS, CONFIG.cohort.activeCohortLabel);

  // Home (/)
  const homeHtml = injectRouteMeta(
    baseHtml,
    ROUTES_SEO.home,
    [
      orgSchema,
      buildWebSiteJsonLd(RESOLVED_ORIGIN),
      buildEcosystemItemListJsonLd(RESOLVED_ORIGIN),
    ],
    [
      '<link rel="preload" as="image" href="/media/apex-hero-1.webp" type="image/webp" fetchpriority="high" />',
    ],
  );
  await fs.writeFile(indexPath, homeHtml, 'utf-8');

  // Coach (/coach)
  const coachDir = path.join(DIST_DIR, 'coach');
  await fs.mkdir(coachDir, { recursive: true });
  const coachHtml = injectRouteMeta(baseHtml, ROUTES_SEO.coach, [
    orgSchema,
    buildCourseJsonLd(
      ROUTES_SEO.coach.description,
      withResolvedOrigin(ROUTES_SEO.coach.canonicalUrl),
      RESOLVED_ORIGIN,
    ),
    buildFaqPageJsonLd(COACH_FAQS),
  ]);
  await fs.writeFile(path.join(coachDir, 'index.html'), coachHtml, 'utf-8');

  // SPA fallback 404.html (with noindex), GitHub Pages .nojekyll, robots.txt, sitemap.xml, and OG cards
  const notFoundHtml = injectRouteMeta(baseHtml, ROUTES_SEO.notFound, [orgSchema]);
  const sitemapXml = buildSitemapXml([ROUTES_SEO.home, ROUTES_SEO.coach]);
  const robotsTxt = buildRobotsTxt();

  await Promise.all([
    fs.rm(path.join(DIST_DIR, 'assets', 'aistudio'), { recursive: true, force: true }),
    fs.writeFile(path.join(DIST_DIR, 'og-home.png'), homeOgPng),
    fs.writeFile(path.join(DIST_DIR, 'og-coach.png'), coachOgPng),
    fs.writeFile(path.join(PUBLIC_DIR, 'og-home.png'), homeOgPng),
    fs.writeFile(path.join(PUBLIC_DIR, 'og-coach.png'), coachOgPng),
    fs.writeFile(path.join(DIST_DIR, '404.html'), notFoundHtml, 'utf-8'),
    fs.writeFile(path.join(DIST_DIR, '.nojekyll'), '', 'utf-8'),
    fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8'),
    fs.writeFile(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf-8'),
  ]);

  console.log(
    'Prerendered static SEO assets: /, /coach, /404.html (noindex), /og-home.png, /og-coach.png, /sitemap.xml, /robots.txt',
  );
}

run().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
