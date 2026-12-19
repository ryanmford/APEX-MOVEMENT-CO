import { useEffect } from 'react';
import { ROUTES_SEO } from '../lib/apex-utils';

interface SEOProps {
  route?: 'home' | 'coach' | 'notFound';
  title?: string;
  description?: string;
  image?: string;
  url?: string;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function removeHeadTag(selector: string): void {
  document.head.querySelector(selector)?.remove();
}

export function stripDocumentJsonLd(doc: Pick<Document, 'head'> | undefined = typeof document !== 'undefined' ? document : undefined): number {
  if (!doc?.head) return 0;
  const nodes = Array.from(doc.head.querySelectorAll('script[type="application/ld+json"]'));
  for (const node of nodes) {
    node.remove();
  }
  return nodes.length;
}

/**
 * Zero-dependency in-place head synchronizer for client-side route transitions.
 * Updates existing prerendered tags in place without duplicating meta/JSON-LD nodes.
 */
export function SEO({
  route = 'home',
  title,
  description,
  image,
  url,
}: SEOProps) {
  const defaults = ROUTES_SEO[route];
  const resolvedTitle = title
    ? title === 'Apex Movement'
      ? title
      : `${title} | Apex Movement`
    : defaults.fullTitle;
  const resolvedDescription = description || defaults.description;
  const resolvedOgTitle = title ? resolvedTitle : defaults.ogTitle || resolvedTitle;
  const resolvedOgDescription = description || defaults.ogDescription || resolvedDescription;
  const resolvedUrl = url !== undefined ? url : defaults.canonicalUrl;
  const resolvedImage = image || defaults.image;
  const robots = defaults.robots;
  const imageAlt = defaults.imageAlt;

  useEffect(() => {
    if (typeof document === 'undefined') return;

    document.title = resolvedTitle;
    upsertMeta('name', 'description', resolvedDescription);

    if (resolvedUrl) {
      upsertCanonical(resolvedUrl);
      upsertMeta('property', 'og:url', resolvedUrl);
      upsertMeta('name', 'twitter:url', resolvedUrl);
    } else {
      removeHeadTag('link[rel="canonical"]');
      removeHeadTag('meta[property="og:url"]');
      removeHeadTag('meta[name="twitter:url"]');
    }

    upsertMeta('property', 'og:title', resolvedOgTitle);
    upsertMeta('property', 'og:description', resolvedOgDescription);
    upsertMeta('property', 'og:image', resolvedImage);
    upsertMeta('property', 'og:image:alt', imageAlt);

    upsertMeta('name', 'twitter:title', resolvedOgTitle);
    upsertMeta('name', 'twitter:description', resolvedOgDescription);
    upsertMeta('name', 'twitter:image', resolvedImage);
    upsertMeta('name', 'twitter:image:alt', imageAlt);

    const existingRobots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (robots) {
      upsertMeta('name', 'robots', robots);
    } else if (existingRobots) {
      existingRobots.remove();
    }

    if (route === 'notFound' || (robots && /\bnoindex\b/i.test(robots))) {
      stripDocumentJsonLd(document);
    }
  }, [
    route,
    resolvedTitle,
    resolvedDescription,
    resolvedOgTitle,
    resolvedOgDescription,
    resolvedUrl,
    resolvedImage,
    imageAlt,
    robots,
  ]);

  return null;
}
