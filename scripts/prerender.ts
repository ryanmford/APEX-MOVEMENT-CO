import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppShell } from '../src/App';
import Coach from '../src/pages/Coach';
import {
  ROUTES_SEO,
  STATIC_REDIRECT_ROUTES,
  buildRouteJsonLd,
  type RouteSeoMeta,
  type StaticRedirectAlias,
} from '../src/lib/seo';
import { SITE_ORIGIN } from '../src/lib/urls';
import { renderHqOgPng } from '../src/lib/hq-og';
import { COACH_FAQS, COACH_LASTMOD } from '../src/data/coach';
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

function renderRouteBodyHtml(pathname: string): string {
  return renderToString(
    React.createElement(
      StaticRouter,
      { location: pathname },
      React.createElement(AppShell, { coachElement: React.createElement(Coach) }),
    ),
  );
}

function buildCspMetaTag(html: string): string {
  const inlineScriptHashes: string[] = [];
  const scriptRegex =
    /<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = scriptRegex.exec(html)) !== null) {
    const body = match[1];
    if (body) {
      const sha = crypto.createHash('sha256').update(body, 'utf8').digest('base64');
      inlineScriptHashes.push(`'sha256-${sha}'`);
    }
  }
  const scriptSrc = ["'self'", ...inlineScriptHashes].join(' ');
  const policy = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "img-src 'self' data:",
    "media-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' mailto:",
  ].join('; ');
  return `<meta http-equiv="Content-Security-Policy" content="${escapeHtml(policy)}" />`;
}

function injectRouteMeta(
  baseHtml: string,
  meta: RouteSeoMeta,
  jsonLdScripts: object[],
  extraHeadTags: string[] = [],
  ssrBodyHtml = '',
): string {
  let html = baseHtml;
  const canonicalUrl = meta.canonicalUrl ? withResolvedOrigin(meta.canonicalUrl) : null;
  const imageUrl = withResolvedOrigin(meta.image);
  const ogTitle = meta.ogTitle || meta.fullTitle;
  const ogDescription = meta.ogDescription || meta.description;

  if (ssrBodyHtml) {
    html = html.replace(/<div\s+id="root"\s*><\/div>/i, () => `<div id="root">${ssrBodyHtml}</div>`);
  }

  const replaceTag = (pattern: RegExp, replacement: string) => {
    html = pattern.test(html) ? html.replace(pattern, () => replacement) : html;
  };

  replaceTag(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(meta.fullTitle)}</title>`);
  replaceTag(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
  );

  if (canonicalUrl) {
    replaceTag(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    );
    replaceTag(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    );
    replaceTag(
      /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:url" content="${escapeHtml(canonicalUrl)}" />`,
    );
  } else {
    html = html.replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/gi, '');
    html = html.replace(/\s*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/gi, '');
    html = html.replace(/\s*<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/gi, '');
  }

  replaceTag(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(ogTitle)}" />`,
  );
  replaceTag(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(ogDescription)}" />`,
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
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(ogTitle)}" />`,
  );
  replaceTag(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(ogDescription)}" />`,
  );
  replaceTag(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`,
  );
  replaceTag(
    /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image:alt" content="${escapeHtml(meta.imageAlt)}" />`,
  );

  html = html.replace(/<meta\s+http-equiv=["']Content-Security-Policy["'][^>]*>\s*/gi, '');
  html = html.replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>\s*/gi, '');
  if (meta.robots) {
    html = html.replace(
      '</head>',
      () => `    <meta name="robots" content="${escapeHtml(meta.robots!)}" />\n  </head>`,
    );
  }

  // Place high-priority preloads ahead of the inline pre-paint <script> so the
  // browser preload scanner discovers the LCP poster without waiting on script parsing.
  if (extraHeadTags.length > 0) {
    const extraBlock = extraHeadTags.map((tag) => `    ${tag}`).join('\n');
    if (/<meta\s+name="theme-color"\s+content="[^"]*"\s*\/?>/i.test(html)) {
      html = html.replace(
        /<meta\s+name="theme-color"\s+content="[^"]*"\s*\/?>/i,
        (match) => `${match}\n${extraBlock}`,
      );
    } else {
      html = html.replace('</head>', () => `${extraBlock}\n  </head>`);
    }
  }

  html = html.replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>\s*/gi, '');
  const ldTags = jsonLdScripts
    .map((schema) => `    <script type="application/ld+json">${JSON.stringify(schema)}</script>`)
    .join('\n');

  if (ldTags) {
    html = html.replace('</head>', () => `${ldTags}\n  </head>`);
  }

  const cspTag = buildCspMetaTag(html);
  if (/<meta\s+charset=["']UTF-8["']\s*\/?>/i.test(html)) {
    html = html.replace(
      /<meta\s+charset=["']UTF-8["']\s*\/?>/i,
      (match) => `${match}\n    ${cspTag}`,
    );
  } else {
    html = html.replace(/<head>/i, () => `<head>\n    ${cspTag}`);
  }
  return html;
}

function buildRedirectStubHtml(alias: StaticRedirectAlias): string {
  const meta = ROUTES_SEO[alias.seoKey];
  const canonicalUrl = withResolvedOrigin(meta.canonicalUrl ?? SITE_ORIGIN);
  const imageUrl = withResolvedOrigin(meta.image);
  const ogTitle = meta.ogTitle || meta.fullTitle;
  const ogDescription = meta.ogDescription || meta.description;
  const redirectBodyScript = `(function(){try{var d=${JSON.stringify(alias.to)};var u=new URL(d,window.location.origin);var p=new URLSearchParams(window.location.search);p.forEach(function(v,k){if(!u.searchParams.has(k))u.searchParams.set(k,v);});var h=window.location.hash||u.hash;window.location.replace(u.pathname+u.search+h);}catch(e){window.location.replace(${JSON.stringify(alias.to)});}})();`;
  const scriptSha = crypto.createHash('sha256').update(redirectBodyScript, 'utf8').digest('base64');
  const csp = `default-src 'self'; script-src 'self' 'sha256-${scriptSha}'; style-src 'unsafe-inline'; object-src 'none'; base-uri 'self'`;

  return `<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="Content-Security-Policy" content="${escapeHtml(csp)}" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex, follow" />
    <meta http-equiv="refresh" content="0; url=${escapeHtml(alias.to)}" />
    <title>${escapeHtml(meta.fullTitle)}</title>
    <meta name="description" content="${escapeHtml(meta.description)}" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Apex Movement" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:title" content="${escapeHtml(ogTitle)}" />
    <meta property="og:description" content="${escapeHtml(ogDescription)}" />
    <meta property="og:image" content="${escapeHtml(imageUrl)}" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="${meta.imageWidth}" />
    <meta property="og:image:height" content="${meta.imageHeight}" />
    <meta property="og:image:alt" content="${escapeHtml(meta.imageAlt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${escapeHtml(canonicalUrl)}" />
    <meta name="twitter:title" content="${escapeHtml(ogTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(ogDescription)}" />
    <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />
    <meta name="twitter:image:alt" content="${escapeHtml(meta.imageAlt)}" />
    <style>html,body{margin:0;background:#030303;color:#a1a1aa;font-family:system-ui,sans-serif}</style>
    <script>${redirectBodyScript}</script>
  </head>
  <body></body>
</html>
`;
}

function buildSitemapXml(routes: Array<{ meta: RouteSeoMeta; lastmod: string }>): string {
  const urls = routes
    .filter((entry): entry is { meta: RouteSeoMeta & { canonicalUrl: string }; lastmod: string } =>
      Boolean(entry.meta.canonicalUrl),
    )
    .map(
      ({ meta, lastmod }) =>
        `  <url>\n    <loc>${escapeHtml(withResolvedOrigin(meta.canonicalUrl))}</loc>\n    <lastmod>${escapeHtml(lastmod)}</lastmod>\n  </url>`,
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

  const homeBodyHtml = renderRouteBodyHtml('/');
  const coachBodyHtml = renderRouteBodyHtml('/coach');

  // Render crisp 1200x630 OpenGraph PNG cards for Home and Coach
  const homeOgPng = renderHqOgPng('home', ECOSYSTEM_STATS, CONFIG.cohort.activeCohortLabel);
  const coachOgPng = renderHqOgPng('coach', ECOSYSTEM_STATS, CONFIG.cohort.activeCohortLabel);

  // Home (/)
  const homeHtml = injectRouteMeta(
    baseHtml,
    ROUTES_SEO.home,
    buildRouteJsonLd('home', { origin: RESOLVED_ORIGIN }),
    [
      '<link rel="preload" as="image" href="/media/apex-hero-1.webp" type="image/webp" fetchpriority="high" />',
    ],
    homeBodyHtml,
  );
  await fs.writeFile(indexPath, homeHtml, 'utf-8');

  // Coach (/coach) — modulepreload hashed Coach chunk so cold hydration avoids a serial RTT
  const assetsDir = path.join(DIST_DIR, 'assets');
  let coachPreloadTags: string[] = [];
  try {
    const assetFiles = await fs.readdir(assetsDir);
    const coachChunk = assetFiles.find((file) => /^Coach-[A-Za-z0-9_-]+\.js$/.test(file));
    if (coachChunk) {
      coachPreloadTags = [`<link rel="modulepreload" crossorigin href="/assets/${coachChunk}" />`];
    }
  } catch {
    // Ignore if assets directory does not exist
  }

  const coachDir = path.join(DIST_DIR, 'coach');
  await fs.mkdir(coachDir, { recursive: true });
  const coachHtml = injectRouteMeta(
    baseHtml,
    ROUTES_SEO.coach,
    buildRouteJsonLd('coach', { faqs: COACH_FAQS, origin: RESOLVED_ORIGIN }),
    coachPreloadTags,
    coachBodyHtml,
  );
  await fs.writeFile(path.join(coachDir, 'index.html'), coachHtml, 'utf-8');

  // Emit lightweight static redirect stubs (/home, /apply, /mentorship, /certifications, /inquiries, /contact)
  await Promise.all(
    STATIC_REDIRECT_ROUTES.map(async (alias) => {
      const aliasDir = path.join(DIST_DIR, alias.fromPath);
      await fs.mkdir(aliasDir, { recursive: true });
      await fs.writeFile(path.join(aliasDir, 'index.html'), buildRedirectStubHtml(alias), 'utf-8');
    }),
  );

  // SPA fallback 404.html (empty #root for client-only routing, with noindex + stripped canonical/og:url/twitter:url/JSON-LD)
  const notFoundHtml = injectRouteMeta(baseHtml, ROUTES_SEO.notFound, []);
  const homeLastmod = ECOSYSTEM_STATS.syncedAt.slice(0, 10);
  const sitemapXml = buildSitemapXml([
    { meta: ROUTES_SEO.home, lastmod: homeLastmod },
    { meta: ROUTES_SEO.coach, lastmod: COACH_LASTMOD },
  ]);
  const robotsTxt = buildRobotsTxt();

  const writeTasks: Array<Promise<unknown>> = [
    fs.rm(path.join(DIST_DIR, 'assets', 'aistudio'), { recursive: true, force: true }),
    fs.writeFile(path.join(DIST_DIR, 'og-home.png'), homeOgPng),
    fs.writeFile(path.join(DIST_DIR, 'og-coach.png'), coachOgPng),
    fs.writeFile(path.join(DIST_DIR, '404.html'), notFoundHtml, 'utf-8'),
    fs.writeFile(path.join(DIST_DIR, '.nojekyll'), '', 'utf-8'),
    fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8'),
    fs.writeFile(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf-8'),
  ];

  if (process.env.UPDATE_PUBLIC_OG === '1') {
    writeTasks.push(
      fs.writeFile(path.join(PUBLIC_DIR, 'og-home.png'), homeOgPng),
      fs.writeFile(path.join(PUBLIC_DIR, 'og-coach.png'), coachOgPng),
    );
  }

  await Promise.all(writeTasks);

  console.log(
    `Prerendered static SSR HTML & SEO assets: / (${homeBodyHtml.length} chars), /coach (${coachBodyHtml.length} chars), ${STATIC_REDIRECT_ROUTES.length} redirect aliases, /404.html, /og-home.png, /og-coach.png, /sitemap.xml, /robots.txt`,
  );
}

run().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
