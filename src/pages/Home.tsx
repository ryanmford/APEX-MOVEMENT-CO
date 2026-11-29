import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SEO } from '../components/SEO';
import {
  CONFIG,
  PORTFOLIO_APPS,
  PORTFOLIO_CORE,
  PORTFOLIO_RESOURCES,
} from '../data';
import { useAppContext } from '../contexts/AppContext';
import { buildSisterAppUrl, cn } from '../lib/apex-utils';
import type { EcosystemAccent, PortfolioProject } from '../types';

const ACCENT_LINE: Record<EcosystemAccent, string> = {
  neutral: 'bg-zinc-950 dark:bg-white',
  blue: 'bg-[#3b82f6]',
  violet: 'bg-[#a855f7]',
  amber: 'bg-amber-500',
};

const ACCENT_TEXT: Record<EcosystemAccent, string> = {
  neutral: 'text-zinc-600 dark:text-zinc-400',
  blue: 'text-blue-600 dark:text-blue-400',
  violet: 'text-purple-600 dark:text-purple-400',
  amber: 'text-amber-700 dark:text-amber-400',
};

const ACCENT_HOVER_BORDER: Record<EcosystemAccent, string> = {
  neutral: 'hover:border-zinc-400 dark:hover:border-white/25',
  blue: 'hover:border-blue-500/50 dark:hover:border-blue-400/50',
  violet: 'hover:border-purple-500/50 dark:hover:border-purple-400/50',
  amber: 'hover:border-amber-500/50 dark:hover:border-amber-400/50',
};

function ProjectCard({
  project,
  theme,
  className,
}: {
  project: PortfolioProject;
  theme: 'light' | 'dark';
  className?: string;
}) {
  const resolvedHref = project.supportsThemeParam
    ? buildSisterAppUrl(project.href, { theme })
    : project.href;

  const cardClasses = cn(
    'group relative flex flex-col justify-between p-6 sm:p-8 rounded-2xl border border-zinc-200 dark:border-white/[0.09] bg-white dark:bg-[#09090b] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white',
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
              /
            </span>
            <span className={cn('font-semibold', ACCENT_TEXT[project.accent])}>
              {project.category}
            </span>
          </div>
          {project.internal ? (
            <ArrowRight
              className="w-4 h-4 text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-950 dark:group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0"
              aria-hidden="true"
            />
          ) : (
            <ArrowUpRight
              className="w-4 h-4 text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-950 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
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
        <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-500">
          {project.meta}
        </span>
        <span className="font-display text-xs font-bold uppercase tracking-wider text-zinc-950 dark:text-white whitespace-nowrap shrink-0">
          {project.ctaLabel}
        </span>
      </div>
    </>
  );

  if (project.internal) {
    return (
      <Link to={project.href} className={cardClasses}>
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

const PROOF_METRICS = [
  { value: 'Est. 2009', label: 'Original parkour gym in Denver, CO' },
  { value: '350+', label: 'Certified coaches worldwide' },
  { value: '4 Apps', label: 'Connected parkour progression network' },
  { value: '25+', label: 'Champions coached across parkour & ninja' },
];

export default function Home() {
  const { theme } = useAppContext();

  return (
    <div className="w-full">
      <SEO route="home" />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-200 dark:border-white/[0.08] pt-32 pb-16 sm:pt-40 sm:pb-24 px-4 sm:px-6">
        {/* Subtle Local Architectural Texture Background (Zero External GIF Dependencies) */}
        <div className="absolute inset-0 z-0 pointer-events-none select-none">
          <img
            src="/apex-brick-logo-blur.jpg"
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover opacity-[0.07] dark:opacity-[0.14] grayscale"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#fafafa]/80 via-[#fafafa]/90 to-[#fafafa] dark:from-[#030303]/70 dark:via-[#030303]/85 dark:to-[#030303]" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="max-w-3xl">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-5">
              Denver, CO · Est. 2009 · Global Parkour Collective
            </p>

            <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[0.98] text-zinc-950 dark:text-white mb-6">
              Move better in the real world.
            </h1>

            <p className="text-base sm:text-lg md:text-xl leading-relaxed text-zinc-600 dark:text-zinc-300 max-w-2xl mb-10">
              Physics-based parkour coaching, accredited mentorship, and open global progression
              platforms built for athletes and coaches.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <a
                href={CONFIG.skoolLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap"
              >
                <span>{CONFIG.cta}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <Link
                to="/coach"
                className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 rounded-xl border border-zinc-300 dark:border-white/15 bg-white/70 dark:bg-white/[0.03] text-zinc-950 dark:text-white font-semibold text-sm hover:bg-zinc-100 dark:hover:bg-white/[0.08] active:scale-[0.98] transition-all whitespace-nowrap"
              >
                <span>Coach Mentorship</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Factual Proof Strip */}
          <div className="mt-16 pt-8 border-t border-zinc-200 dark:border-white/[0.08] grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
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

      {/* Portfolio Section 1: The Connected Apex Web Apps */}
      <section id="ecosystem" className="py-16 sm:py-24 px-4 sm:px-6 scroll-mt-24">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-2">
                Apex Network
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
                Open parkour platforms
              </h2>
            </div>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-md">
              Three live web apps unifying speed courses, skill sends, and career progression on
              one public record.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {PORTFOLIO_APPS.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                theme={theme}
                className={project.featured ? 'md:col-span-2' : undefined}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio Section 2: Coaching, Community & Flagship Gym */}
      <section
        id="apex"
        className="py-16 sm:py-24 px-4 sm:px-6 border-t border-zinc-200 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-white/[0.015]"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-2">
                Education &amp; Practice
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
                Coaching, community, and gym
              </h2>
            </div>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-md">
              Built for practitioners training for longevity and coaches turning craft into a
              career.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {PORTFOLIO_CORE.map((project) => (
              <ProjectCard key={project.id} project={project} theme={theme} />
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio Section 3: Writing, Gear & Archive */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 border-t border-zinc-200 dark:border-white/[0.08]">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-2">
              More From Apex
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Writing, apparel, and archive
            </h2>
          </div>

          <div className="divide-y divide-zinc-200 dark:divide-white/[0.08] border-y border-zinc-200 dark:border-white/[0.08]">
            {PORTFOLIO_RESOURCES.map((item) => (
              <a
                key={item.title}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-100/60 dark:hover:bg-white/[0.02] -mx-3 px-3 rounded-xl transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <h3 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-white">
                      {item.title}
                    </h3>
                    <span className="font-mono text-xs text-zinc-500 dark:text-zinc-500">
                      {item.meta}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{item.subtitle}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-zinc-950 dark:text-white shrink-0">
                  {item.ctaLabel}
                  <ArrowUpRight
                    className="w-4 h-4 text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                    aria-hidden="true"
                  />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
