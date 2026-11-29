import React from 'react';
import { Helmet } from 'react-helmet-async';
import {
  ROUTES_SEO,
  CANONICAL_SAME_AS,
  buildCourseJsonLd,
  buildEcosystemItemListJsonLd,
  buildFaqPageJsonLd,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
} from '../lib/apex-utils';
import { COACH_FAQS } from '../data/coach';

interface SEOProps {
  route?: 'home' | 'coach' | 'notFound';
  title?: string;
  description?: string;
  image?: string;
  url?: string;
}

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
  const resolvedUrl = url || defaults.canonicalUrl;
  const resolvedImage = image || defaults.image;

  const schemas: object[] = [buildOrganizationJsonLd(CANONICAL_SAME_AS)];
  if (route === 'home') {
    schemas.push(buildWebSiteJsonLd(), buildEcosystemItemListJsonLd());
  } else if (route === 'coach') {
    schemas.push(
      buildCourseJsonLd(resolvedDescription, resolvedUrl),
      buildFaqPageJsonLd(COACH_FAQS),
    );
  }

  return (
    <Helmet>
      <title>{resolvedTitle}</title>
      <meta name="description" content={resolvedDescription} />
      {defaults.robots && <meta name="robots" content={defaults.robots} />}
      <link rel="canonical" href={resolvedUrl} />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Apex Movement" />
      <meta property="og:url" content={resolvedUrl} />
      <meta property="og:title" content={resolvedTitle} />
      <meta property="og:description" content={resolvedDescription} />
      <meta property="og:image" content={resolvedImage} />
      <meta property="og:image:type" content="image/png" />
      <meta property="og:image:width" content={String(defaults.imageWidth)} />
      <meta property="og:image:height" content={String(defaults.imageHeight)} />
      <meta property="og:image:alt" content={defaults.imageAlt} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={resolvedUrl} />
      <meta name="twitter:title" content={resolvedTitle} />
      <meta name="twitter:description" content={resolvedDescription} />
      <meta name="twitter:image" content={resolvedImage} />
      <meta name="twitter:image:alt" content={defaults.imageAlt} />

      {schemas.map((schema, idx) => (
        <script key={idx} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}
