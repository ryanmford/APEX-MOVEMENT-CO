import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SEO } from '../components/SEO';
import { HeroMediaReel } from '../components/HeroMediaReel';
import {
  CONFIG,
  ECOSYSTEM_STATS,
  PORTFOLIO_APPS,
  PORTFOLIO_CORE,
  PORTFOLIO_RESOURCES,
} from '../data';
import { useAppContext } from '../contexts/AppContext';
import { cn, isSlowConnection } from '../lib/apex-utils';
import { formatSyncDate, MISSION_TARGETS } from '../lib/stats';
import { ACCENT_HOVER_BORDER, ACCENT_LINE, ACCENT_TEXT } from '../lib/tokens';
import { preloadCoachRoute } from '../lib/route-preload';
import type { PortfolioProject } from '../types';

const maxActiveCountries = Math.max(
  ECOSYSTEM_STATS.apw.countries,
  ECOSYSTEM_STATS.speed.countries,
  ECOSYSTEM_STATS.skill.countries,
);

const maxActiveCities = Math.max(
  ECOSYSTEM_STATS.apw.cities,
  ECOSYSTEM_STATS.speed.cities,
  ECOSYSTEM_STATS.skill.cities,
);

const syncedDateLabel = formatSyncDate(ECOSYSTEM_STATS.syncedAt);

const PROOF_METRICS = [
  { value: 'Est. 2009', label: 'Original parkour gym in Denver, CO' },
  { value: '350+', label: 'Certified coaches trained worldwide' },
  {
    value: `${ECOSYSTEM_STATS.apw.spots.toLocaleString('en-US')} Spots`,
    label: `${maxActiveCountries} countries · ${maxActiveCities} cities mapped`,
  },
  {
    value: `${ECOSYSTEM_STATS.apw.clips.toLocaleString('en-US')} Clips`,
    label: `Verified across ${ECOSYSTEM_STATS.apw.players.toLocaleString('en-US')} active players`,
  },
];

const MISSION_METRICS = [
  {
    label: 'Countries',
    current: maxActiveCountries,
    target: MISSION_TARGETS.countries,
    targetLabel: '100',
    path: '/map',
    barClass: 'bg-[#a855f7]',
  },
  {
    label: 'Players',
    current: ECOSYSTEM_STATS.apw.players,
    target: MISSION_TARGETS.players,
    targetLabel: '1K',
    path: '/players',
    barClass: 'bg-zinc-950 dark:bg-white',
  },
  {
    label: 'Mapped Spots',
    current: ECOSYSTEM_STATS.apw.spots,
    target: MISSION_TARGETS.spots,
    targetLabel: '1K',
    path: '/map',
    barClass: 'bg-[#f4792f]',
  },
  {
    label: 'Verified Clips',
    current: ECOSYSTEM_STATS.apw.clips,
    target: MISSION_TARGETS.clips,
    targetLabel: '10K',
    path: '/hof',
    barClass: 'bg-[#3b82f6]',
  },
];

function EcosystemAppCard({
  project,
  className,
}: {
  project: PortfolioProject;
  className?: string;
}) {
  const { trackUrl } = useAppContext();
  const resolvedHref = trackUrl(project.href, {
    includeTheme: project.supportsThemeParam,
    placement: `card_${project.id}`,
  });

  return (
    <article
      className={cn(
        'group relative flex flex-col justify-between p-6 sm:p-8 rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#09090b] transition-colors duration-200 has-[h3_a:focus-visible]:ring-2 has-[h3_a:focus-visible]:ring-zinc-950 dark:has-[h3_a:focus-visible]:ring-white',
        ACCENT_HOVER_BORDER[project.accent],
        className,
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2.5 text-xs font-mono tabular-nums">
            <span
              className={cn('w-4 h-[2px] shrink-0', ACCENT_LINE[project.accent])}
              aria-hidden="true"
            />
            <span className="text-zinc-400 dark:text-zinc-500">{project.index}</span>
            <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">
              ·
            </span>
            <span className={cn('font-semibold', ACCENT_TEXT[project.accent])}>
              {project.category}
            </span>
          </div>

          <span
            aria-hidden="true"
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-white/[0.04] group-hover:bg-zinc-950 group-hover:text-white group-hover:border-zinc-950 dark:group-hover:bg-white dark:group-hover:text-zinc-950 dark:group-hover:border-white font-display text-xs font-bold uppercase tracking-wider text-zinc-950 dark:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <span>{project.ctaLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />
          </span>
        </div>

        <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white mb-3">
          <a
            href={resolvedHref}
            target="_blank"
            rel="noopener noreferrer"
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {project.title}
          </a>
        </h3>

        <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-2xl">
          {project.summary}
        </p>

        {project.statsLine && (
          <p className="mt-4 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {project.statsLine}
          </p>
        )}
      </div>

      <div className="mt-7 pt-5 border-t border-zinc-200/80 dark:border-white/[0.06] flex flex-col gap-4">
        {project.deepLinks && project.deepLinks.length > 0 && (
          <div
            className="relative z-10 flex flex-wrap items-center gap-2"
            aria-label={`${project.title} quick links`}
          >
            {project.deepLinks.map((deep) => (
              <a
                key={deep.path}
                href={trackUrl(project.href, {
                  path: deep.path,
                  includeTheme: project.supportsThemeParam,
                  placement: `card_${project.id}_${deep.path.replace(/^\/+/, '')}`,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-zinc-50/90 dark:bg-white/[0.03] text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-zinc-400 dark:hover:border-white/25 hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                <span>{deep.label}</span>
                <ArrowUpRight className="w-3 h-3 opacity-60 shrink-0" strokeWidth={2.5} aria-hidden="true" />
              </a>
            ))}
          </div>
        )}

        {project.featured && (
          <div className="relative z-10 pt-4 border-t border-zinc-200/70 dark:border-white/[0.06]">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">
                Global Parkour Mission
              </span>
              <span className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                Target: 100 countries · 1K players · 1K spots · 10K clips
              </span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {MISSION_METRICS.map((m) => {
                const pct = Math.max(3, Math.min(100, Math.round((m.current / m.target) * 100)));
                return (
                  <a
                    key={m.label}
                    href={trackUrl(CONFIG.links.apw, {
                      path: m.path,
                      includeTheme: true,
                      placement: `mission_${m.label.toLowerCase().replace(/\s+/g, '_')}`,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/metric block rounded-xl p-2.5 border border-transparent hover:border-zinc-200 dark:hover:border-white/[0.08] hover:bg-zinc-50 dark:hover:bg-white/[0.03] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                  >
                    <div className="flex items-baseline justify-between gap-2 mb-1.5">
                      <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400 group-hover/metric:text-zinc-950 dark:group-hover/metric:text-white transition-colors">
                        {m.label}
                      </span>
                      <span className="font-mono text-xs font-semibold tabular-nums text-zinc-950 dark:text-white">
                        {m.current.toLocaleString('en-US')}
                        <span className="text-zinc-400 dark:text-zinc-600 font-normal">
                          {' '}
                          / {m.targetLabel}
                        </span>
                      </span>
                    </div>
                    <div
                      className="h-1.5 w-full rounded-full bg-zinc-200/80 dark:bg-white/[0.08] overflow-hidden"
                      aria-hidden="true"
                    >
                      <div
                        className={cn('h-full rounded-full', m.barClass)}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        )}

        <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
          {project.meta}
        </span>
      </div>
    </article>
  );
}

function CoreProjectCard({
  project,
  className,
}: {
  project: PortfolioProject;
  className?: string;
}) {
  const { trackUrl } = useAppContext();
  const resolvedHref = project.internal
    ? project.href
    : trackUrl(project.href, {
        includeTheme: project.supportsThemeParam,
        placement: `core_${project.id}`,
      });

  const cardClasses = cn(
    'group relative flex flex-col justify-between p-6 sm:p-8 rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#09090b] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white',
    ACCENT_HOVER_BORDER[project.accent],
    className,
  );

  const inner = (
    <>
      <div>
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2.5 text-xs font-mono tabular-nums">
            <span
              className={cn('w-4 h-[2px] shrink-0', ACCENT_LINE[project.accent])}
              aria-hidden="true"
            />
            <span className="text-zinc-400 dark:text-zinc-500">{project.index}</span>
            <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">
              ·
            </span>
            <span className={cn('font-semibold', ACCENT_TEXT[project.accent])}>
              {project.category}
            </span>
          </div>
          {project.internal ? (
            <ArrowRight
              className="w-4 h-4 text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-950 dark:group-hover:text-white group-hover:translate-x-0.5 transition-[color,transform] shrink-0"
              aria-hidden="true"
            />
          ) : (
            <ArrowUpRight
              className="w-4 h-4 text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-950 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-[color,transform] shrink-0"
              aria-hidden="true"
            />
          )}
        </div>

        <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white mb-3">
          {project.title}
        </h3>

        <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-xl">
          {project.summary}
        </p>
      </div>

      <div className="mt-8 pt-5 border-t border-zinc-200/80 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
          {project.meta}
        </span>
        <span className="font-display text-xs font-bold uppercase tracking-wider text-zinc-950 dark:text-white whitespace-nowrap shrink-0">
          {project.ctaLabel}
        </span>
      </div>
    </>
  );

  if (project.internal) {
    const isCoachLink = project.href === '/coach';
    return (
      <Link
        to={project.href}
        onPointerEnter={isCoachLink ? preloadCoachRoute : undefined}
        onFocus={isCoachLink ? preloadCoachRoute : undefined}
        onTouchStart={isCoachLink ? preloadCoachRoute : undefined}
        className={cardClasses}
      >
        {inner}
      </Link>
    );
  }

  return (
    <a
      href={resolvedHref}
      target="_blank"
      rel="noopener noreferrer"
      className={cardClasses}
    >
      {inner}
    </a>
  );
}

export default function Home() {
  const { openModal, trackUrl } = useAppContext();

  useEffect(() => {
    if (isSlowConnection()) return;
    type IdleWindow = Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const win = window as IdleWindow;
    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(
        () => {
          void preloadCoachRoute();
        },
        { timeout: 2500 },
      );
      return () => win.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(() => {
      void preloadCoachRoute();
    }, 1800);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="w-full">
      <SEO route="home" />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#050507] pt-6 pb-10 sm:pt-10 sm:pb-14 px-4 sm:px-6">
        <div
          aria-hidden="true"
          className="hq-arch-grid pointer-events-none absolute inset-0 opacity-[0.45] dark:opacity-[0.22]"
        />

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <div className="inline-flex max-w-full items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs tracking-tight sm:tracking-normal font-mono text-zinc-500 dark:text-zinc-400 mb-2.5 sm:mb-4 tabular-nums">
                  <span className="inline-flex items-center gap-[3px] sm:gap-1 shrink-0" aria-hidden="true">
                    <span className="w-2 sm:w-3.5 h-[2px] rounded-full bg-[#f4792f]" />
                    <span className="w-2 sm:w-3.5 h-[2px] rounded-full bg-[#3b82f6]" />
                    <span className="w-2 sm:w-3.5 h-[2px] rounded-full bg-[#a855f7]" />
                  </span>
                  <span className="min-w-0 truncate whitespace-nowrap">
                    Denver, CO · Est. 2009 · {maxActiveCountries} countries · {maxActiveCities} cities
                  </span>
                </div>

                <h1 className="font-display text-[2.125rem] sm:text-5xl lg:text-[3.75rem] font-bold tracking-tight leading-[1.03] text-zinc-950 dark:text-white mb-2.5 sm:mb-5">
                  Move better in the real world.
                </h1>

                <p className="text-sm sm:text-lg leading-snug sm:leading-relaxed text-zinc-600 dark:text-zinc-300 max-w-xl mb-5 sm:mb-7">
                  Principle-based parkour coaching, accredited mentorship, and open global progression
                  platforms built for athletes and coaches.
                </p>

                <div className="grid grid-cols-2 sm:flex sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
                  <a
                    href={trackUrl(CONFIG.skoolLink, { placement: 'hero_skool' })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2.5 min-h-[44px] sm:min-h-[48px] px-3 sm:px-7 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-semibold text-xs sm:text-sm hover:opacity-90 active:scale-[0.98] transition-opacity whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                  >
                    <span className="sm:hidden">Join Skool</span>
                    <span className="hidden sm:inline">{CONFIG.cta}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                  </a>

                  <Link
                    to="/coach"
                    onPointerEnter={preloadCoachRoute}
                    onFocus={preloadCoachRoute}
                    onTouchStart={preloadCoachRoute}
                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2.5 min-h-[44px] sm:min-h-[48px] px-3 sm:px-6 rounded-xl border border-zinc-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.03] text-zinc-950 dark:text-white font-semibold text-xs sm:text-sm hover:bg-zinc-100 dark:hover:bg-white/[0.08] active:scale-[0.98] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
                  >
                    <span>Coach Mentorship</span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            <HeroMediaReel />
          </div>

          {/* Ecosystem Pulse Metrics */}
          <div className="mt-8 sm:mt-10 pt-6 sm:pt-7 border-t border-zinc-200 dark:border-white/[0.08] grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8">
            {PROOF_METRICS.map((item) => (
              <div key={item.value} className="space-y-1">
                <div className="font-mono text-xl sm:text-2xl font-bold tabular-nums text-zinc-950 dark:text-white">
                  {item.value}
                </div>
                <div className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 1: Open Parkour Platforms + Global Mission */}
      <section
        id="ecosystem"
        className="py-14 sm:py-20 px-4 sm:px-6 scroll-mt-[calc(var(--hq-header-h)+var(--safe-top)+1rem)]"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
            <div>
              <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400 mb-2 tabular-nums">
                Apex Network{syncedDateLabel ? ` · Synced ${syncedDateLabel}` : ''}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
                Open parkour platforms
              </h2>
            </div>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-md">
              Train foundations, test on real spots, record on the ledger, and coach for a living.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {PORTFOLIO_APPS.map((project) => (
              <EcosystemAppCard
                key={project.id}
                project={project}
                className={project.featured ? 'md:col-span-2' : undefined}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Coaching, Community, & Gym */}
      <section
        id="apex"
        className="py-14 sm:py-20 px-4 sm:px-6 border-t border-zinc-200 dark:border-white/[0.08] scroll-mt-[calc(var(--hq-header-h)+var(--safe-top)+1rem)]"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
            <div>
              <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400 mb-2">
                Education &amp; Practice
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
                Coaching, community, &amp; gym
              </h2>
            </div>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-md">
              Built for practitioners training for longevity and coaches turning craft into a
              career.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {PORTFOLIO_CORE.map((project) => (
              <CoreProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Writing, Apparel, Archive, & Inquiries (2×2 Compact Grid) */}
      <section className="py-14 sm:py-18 px-4 sm:px-6 border-t border-zinc-200 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-white/[0.015]">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400 mb-2">
              More From Apex
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Writing, apparel, archive, &amp; inquiries
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-px rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-200 dark:bg-white/[0.08] overflow-hidden">
            {PORTFOLIO_RESOURCES.map((item) => (
              <a
                key={item.title}
                href={trackUrl(item.href, {
                  placement: `resource_${item.meta.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-5 sm:p-6 flex flex-col justify-between gap-4 bg-white dark:bg-[#09090b] hover:bg-zinc-50 dark:hover:bg-[#111114] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-white">
                      {item.title}
                    </h3>
                    <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      {item.meta}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {item.subtitle}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-zinc-950 dark:text-white">
                  {item.ctaLabel}
                  <ArrowUpRight
                    className="w-4 h-4 text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-[color,transform]"
                    aria-hidden="true"
                  />
                </span>
              </a>
            ))}

            <button
              type="button"
              onClick={() => openModal('inquiries')}
              className="group w-full text-left p-5 sm:p-6 flex flex-col justify-between gap-4 bg-white dark:bg-[#09090b] hover:bg-zinc-50 dark:hover:bg-[#111114] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-white">
                    Projects, Media, &amp; Partnerships
                  </h3>
                  <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                    Stunts · Events · Press
                  </span>
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Direct routing for commercial projects, course sponsorships, facility events, and
                  mentorship calls.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-zinc-950 dark:text-white">
                Route Inquiry
                <ArrowRight
                  className="w-4 h-4 text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white group-hover:translate-x-0.5 transition-[color,transform]"
                  aria-hidden="true"
                />
              </span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
