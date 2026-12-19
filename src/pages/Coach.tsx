import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Users,
  TrendingUp,
  ShieldCheck,
  Award,
  Medal,
  Zap,
  ChevronDown,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { CONFIG, ECOSYSTEM_STATS } from '../data';
import {
  COACH_ALUMNI,
  COACH_OUTCOME_TRACKS,
  COHORT_COMMITMENT_SPECS,
  ENROLLMENT_STEPS,
  COACH_METHOD_POINTS,
  ASSISTANT_COACHES,
  PROGRAM_MODULES,
  COACH_FAQS,
} from '../data/coach';
import { useAppContext } from '../contexts/AppContext';
import { cn, scrollIntoViewSafe } from '../lib/apex-utils';
import type { ProgramModule } from '../types';

const INITIAL_ALUMNI_COUNT = 8;
const COACHING_MODULES = PROGRAM_MODULES.filter((m) => m.track === 'coaching');
const BUSINESS_MODULES = PROGRAM_MODULES.filter((m) => m.track === 'business');

function ModuleIcon({ iconKey }: { iconKey: ProgramModule['iconKey'] }) {
  const cls = 'w-5 h-5 text-amber-600 dark:text-amber-400';
  switch (iconKey) {
    case 'award':
      return <Award className={cls} aria-hidden="true" />;
    case 'medal':
      return <Medal className={cls} aria-hidden="true" />;
    case 'zap':
      return <Zap className={cls} aria-hidden="true" />;
    case 'users':
      return <Users className={cls} aria-hidden="true" />;
    case 'trending':
      return <TrendingUp className={cls} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className={cls} aria-hidden="true" />;
  }
}

export default function Coach() {
  const { trackUrl } = useAppContext();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [showAllAlumni, setShowAllAlumni] = useState(false);
  const [showMobileStickyCta, setShowMobileStickyCta] = useState(false);

  const heroCtaRef = useRef<HTMLDivElement>(null);
  const finalCtaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const heroEl = heroCtaRef.current;
    const finalEl = finalCtaRef.current;
    if (!heroEl || !finalEl) return;

    let heroVisible = true;
    let finalVisible = false;
    let hasPassedHero = false;

    const updateVisibility = () => {
      setShowMobileStickyCta(hasPassedHero && !heroVisible && !finalVisible);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === heroEl) {
            heroVisible = entry.isIntersecting;
            if (!entry.isIntersecting && entry.boundingClientRect.top < 0) {
              hasPassedHero = true;
            } else if (entry.boundingClientRect.top >= 0) {
              hasPassedHero = false;
            }
          } else if (entry.target === finalEl) {
            finalVisible = entry.isIntersecting;
          }
        }
        updateVisibility();
      },
      { threshold: 0.05 },
    );

    observer.observe(heroEl);
    observer.observe(finalEl);
    return () => observer.disconnect();
  }, []);

  const visibleAlumni = showAllAlumni ? COACH_ALUMNI : COACH_ALUMNI.slice(0, INITIAL_ALUMNI_COUNT);

  const apwCoachesLedgerUrl = trackUrl(CONFIG.links.apw, {
    path: '/coaches',
    includeTheme: true,
    placement: 'coach_apw_ledger',
    campaign: 'coach_mentorship',
  });

  return (
    <div className="w-full bg-[#fafafa] dark:bg-[#030303] text-zinc-950 dark:text-white transition-colors duration-200 pt-[calc(3.5rem+var(--safe-top))] sm:pt-[calc(4rem+var(--safe-top))]">
      <SEO route="coach" />

      {/* Single-Source Cohort Status Bar — Architectural Obsidian Strip (60-30-10 Accent Discipline) */}
      <a
        id="coach-cohort-banner"
        href={trackUrl(CONFIG.calendlyLink, {
          placement: 'coach_banner',
          campaign: 'coach_mentorship',
        })}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={CONFIG.cohort.bannerAria}
        className="group w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-1.5 text-center font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-wider bg-zinc-950 dark:bg-[#09090b] hover:bg-zinc-900 dark:hover:bg-white/[0.04] border-b border-zinc-800 dark:border-white/[0.08] transition-colors text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400"
      >
        <span className="w-3 h-[2px] bg-amber-400 shrink-0" aria-hidden="true" />
        <span className="hidden min-[480px]:inline truncate">{CONFIG.cohort.bannerFull}</span>
        <span className="hidden min-[350px]:inline min-[480px]:hidden truncate">
          {CONFIG.cohort.bannerMedium}
        </span>
        <span className="min-[350px]:hidden truncate">{CONFIG.cohort.bannerShort}</span>
        <ArrowUpRight
          className="w-3.5 h-3.5 text-amber-400 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
          strokeWidth={2.5}
          aria-hidden="true"
        />
      </a>

      {/* Hero Section — Shared Architectural Grid + State-Aware Cohort CTA */}
      <section className="relative overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-28 px-4 sm:px-6 border-b border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#050507]">
        <div
          aria-hidden="true"
          className="hq-arch-grid pointer-events-none absolute inset-0 opacity-[0.45] dark:opacity-[0.22]"
        />

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400 mb-5 tabular-nums">
            Apex Method Mentorship · 3-Month Cohort · {CONFIG.cohort.activeCohortLabel}
          </p>

          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.03] mb-6">
            Turn your parkour skills into scalable coaching{' '}
            <span className="text-amber-700 dark:text-amber-400">
              systems, brands, &amp; income
            </span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-zinc-600 dark:text-zinc-300 max-w-2xl mx-auto leading-relaxed mb-10">
            Apply and book a call to see if the 3-month Apex Method Mentorship is a good fit.{' '}
            {CONFIG.cohort.description}
          </p>

          <div
            ref={heroCtaRef}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <a
              href={trackUrl(CONFIG.calendlyLink, {
                placement: 'coach_hero',
                campaign: 'coach_mentorship',
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 min-h-[52px] px-8 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-display font-bold uppercase tracking-wider text-xs sm:text-sm transition-colors active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-amber-400"
            >
              <span>{CONFIG.cohort.primaryCtaLabel}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => scrollIntoViewSafe(document.getElementById('alumni'))}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 min-h-[52px] px-6 rounded-xl border border-zinc-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.03] text-zinc-900 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.08] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
            >
              <span>See 350+ Alumni</span>
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Unboxed B2B Qualification & Commitment Specs */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {COHORT_COMMITMENT_SPECS.map((spec, idx) => (
              <React.Fragment key={spec}>
                {idx > 0 && (
                  <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">
                    ·
                  </span>
                )}
                <span>{spec}</span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Alumni Directory (Outcome Practice Tracks + Expandable Full Roster) */}
      <section
        id="alumni"
        className="py-16 sm:py-24 px-4 sm:px-6 border-b border-zinc-200 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-white/[0.015] scroll-mt-[calc(5rem+var(--safe-top))]"
      >
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mx-auto text-center mb-10 space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 tabular-nums">
              Alumni Track Record
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              350+ coaches, gym owners, and educators trained since 2011
            </h2>
            <div>
              <a
                href={apwCoachesLedgerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[44px] rounded-md text-xs sm:text-sm font-medium text-amber-700 dark:text-amber-400 hover:underline tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <span>
                  Verify {ECOSYSTEM_STATS.apw.coaches.toLocaleString('en-US')} certified coaches on
                  the public APW Coach Ledger
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* 3 Thesis-Aligned Graduate Practice Archetypes */}
          <div className="mb-10 grid grid-cols-1 md:grid-cols-3 gap-px border border-zinc-200 dark:border-white/[0.08] rounded-2xl overflow-hidden bg-zinc-200 dark:bg-white/[0.08]">
            {COACH_OUTCOME_TRACKS.map((track) => (
              <div
                key={track.index}
                className="p-6 bg-white dark:bg-[#09090b] flex flex-col justify-between"
              >
                <div>
                  <div className="font-mono text-xs tabular-nums text-amber-700 dark:text-amber-400 font-semibold mb-3">
                    {track.index}.
                  </div>
                  <h3 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-white mb-2">
                    {track.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {track.summary}
                  </p>
                </div>
                <p className="mt-5 pt-3 border-t border-zinc-200/70 dark:border-white/[0.06] font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                  {track.proof}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {visibleAlumni.map((alum) => (
              <a
                key={`${alum.name}-${alum.cohort}`}
                href={alum.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-4 rounded-xl border border-zinc-200/90 dark:border-white/[0.08] bg-white dark:bg-[#09090b] hover:border-zinc-400 dark:hover:border-white/25 transition-colors flex flex-col justify-between min-h-[104px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-display text-sm sm:text-base font-bold tracking-tight text-zinc-950 dark:text-white leading-snug">
                      {alum.name}
                    </div>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-600 group-hover:text-zinc-950 dark:group-hover:text-white shrink-0 mt-0.5 transition-colors"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-400 leading-snug">
                    {alum.role}
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                  <span>{alum.cohort}</span>
                  <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">
                    ·
                  </span>
                  <span>{alum.metric}</span>
                </div>
              </a>
            ))}
          </div>

          {COACH_ALUMNI.length > INITIAL_ALUMNI_COUNT && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllAlumni((prev) => !prev)}
                aria-expanded={showAllAlumni}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl border border-zinc-300 dark:border-white/15 bg-white dark:bg-[#09090b] text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:border-zinc-400 dark:hover:border-white/30 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                <span>
                  {showAllAlumni
                    ? 'Show fewer alumni'
                    : `Show all ${COACH_ALUMNI.length} featured alumni`}
                </span>
                <ChevronDown
                  className={cn(
                    'w-4 h-4 transition-transform duration-150',
                    showAllAlumni && 'rotate-180',
                  )}
                  aria-hidden="true"
                />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Problem & Solution */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 border-b border-zinc-200 dark:border-white/[0.08]">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-10 md:gap-16 items-start">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-3">
              The Bottleneck
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-6">
              You have the skills, not the systems.
            </h2>
            <p className="text-base sm:text-lg leading-relaxed text-zinc-600 dark:text-zinc-300 mb-5">
              Building an audience in parkour education is difficult. You have put thousands of
              hours into your craft and built real expertise.
            </p>
            <p className="text-base sm:text-lg leading-relaxed text-zinc-600 dark:text-zinc-300">
              Likes do not pay rent. Trading every hour on the gym floor leads to burnout. You work
              harder every year, yet income stays capped by your calendar.
            </p>
          </div>

          <div className="p-6 sm:p-8 rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#09090b]">
            <h3 className="font-display text-2xl font-bold tracking-tight mb-6">
              The Apex Method
            </h3>
            <ul className="space-y-4">
              {COACH_METHOD_POINTS.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-5 h-5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400"
                    aria-hidden="true"
                  />
                  <span className="text-sm sm:text-base font-medium text-zinc-800 dark:text-zinc-200">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Founder Story */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 border-b border-zinc-200 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-white/[0.015]">
        <div className="max-w-5xl mx-auto grid md:grid-cols-12 gap-10 md:gap-12 items-start">
          <div className="md:col-span-5">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/[0.08] bg-zinc-200 dark:bg-zinc-900">
              <img
                src="/ryanford.webp"
                alt="Ryan Ford, Apex Founder and Head Coach"
                width={960}
                height={960}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-4">
              <div className="font-display text-base font-bold">Ryan Ford</div>
              <div className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                Founder &amp; Head Coach
              </div>
            </div>
          </div>

          <div className="md:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-3">
              Background
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-6">
              From athlete to coach to founder
            </h2>
            <div className="space-y-5 text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
              <p>
                At 16, I taught myself parkour by downloading videos on a dial-up modem before
                YouTube existed. At 19, I started the first parkour classes in the Americas while
                working as an athlete with ESPN, HP, and K-Swiss. At 21, I opened one of the first
                parkour gyms in the world: Apex Movement in Denver, Colorado.
              </p>
              <p>
                No blueprint existed for turning parkour into a legitimate career. Over the next two
                decades, we scaled Apex to 6 locations, pioneered parkour coaching in person and
                online, and created a certification taken by 350+ coaches worldwide—now accredited
                by the United States Parkour Association.
              </p>
              <p>
                By combining technical parkour skill work with structured strength and conditioning,
                those systems helped produce 25+ champions across parkour, chase tag, and ninja.
              </p>
              <p className="font-semibold text-zinc-950 dark:text-white">
                Everything learned scaling gyms, writing Parkour Strength Training, building
                curriculum for tens of thousands of students, and growing a 100k-subscriber YouTube
                channel is distilled into repeatable coaching and business systems.
              </p>
              <p className="font-semibold text-zinc-950 dark:text-white">
                The Apex Mentorship is the parkour and business coaching I wish existed when I
                started coaching in 2006 and opened my first gym in 2009.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Coaching Team */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 border-b border-zinc-200 dark:border-white/[0.08]">
        <div className="max-w-5xl mx-auto">
          <div className="mb-12">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-2">
              Mentorship Staff
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Assistant coaches
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {ASSISTANT_COACHES.map((coach) => (
              <a
                key={coach.name}
                href={trackUrl(coach.url, {
                  placement: `staff_${coach.name.toLowerCase().replace(/\s+/g, '_')}`,
                  campaign: 'coach_mentorship',
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#09090b] hover:border-zinc-400 dark:hover:border-white/25 overflow-hidden flex flex-col transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
              >
                <div className="aspect-square w-full overflow-hidden bg-zinc-200 dark:bg-zinc-900">
                  <img
                    src={coach.image}
                    alt={`${coach.name}, ${coach.role}`}
                    width={coach.width}
                    height={coach.height}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-display text-xl font-bold tracking-tight">{coach.name}</h3>
                    <ArrowUpRight
                      className="w-4 h-4 text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white shrink-0 mt-1 transition-colors"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
                    {coach.credentials}
                  </p>
                  <div className="mt-auto pt-3 border-t border-zinc-200/80 dark:border-white/[0.06] flex items-center justify-between gap-2 font-mono text-xs">
                    <span className="text-amber-700 dark:text-amber-400">{coach.focus}</span>
                    <span className="text-zinc-500 dark:text-zinc-400 shrink-0">{coach.handle}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Program Details */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 border-b border-zinc-200 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-white/[0.015]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-2">
                Curriculum
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-3">
                Inside the 3-month program
              </h2>
              <p className="text-base text-zinc-600 dark:text-zinc-400">
                Not passive video courses—hands-on implementation across coaching craft and business
                execution.
              </p>
            </div>
            <a
              href={apwCoachesLedgerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#09090b] text-xs font-display font-bold uppercase tracking-wider text-zinc-950 dark:text-white hover:border-zinc-400 dark:hover:border-white/25 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white"
            >
              <span>View 4-Track Cert Ledger</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
            </a>
          </div>

          <div className="mb-14">
            <h3 className="font-display text-xl font-bold tracking-tight mb-5">Coaching skills</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {COACHING_MODULES.map((mod) => (
                <div
                  key={mod.title}
                  className="p-6 rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#09090b] flex flex-col"
                >
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <ModuleIcon iconKey={mod.iconKey} />
                    <span className="font-mono text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400 tabular-nums">
                      {mod.timeline}
                    </span>
                  </div>
                  <h4 className="font-display text-xl font-bold tracking-tight mb-3">
                    {mod.title}
                  </h4>
                  <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {mod.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display text-xl font-bold tracking-tight mb-5">Business skills</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {BUSINESS_MODULES.map((mod) => (
                <div
                  key={mod.title}
                  className="p-6 rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#09090b] flex flex-col"
                >
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <ModuleIcon iconKey={mod.iconKey} />
                    <span className="font-mono text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400 tabular-nums">
                      {mod.timeline}
                    </span>
                  </div>
                  <h4 className="font-display text-xl font-bold tracking-tight mb-3">
                    {mod.title}
                  </h4>
                  <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {mod.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Mid-Page Conversion Strip */}
          <div className="mt-12 p-6 sm:p-8 rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#09090b] flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-amber-700 dark:text-amber-400 tabular-nums">
                {CONFIG.cohort.heroPillLabel}
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
                Ready to build your coaching practice?
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Book an intro call to review fit, cohort schedule, and certification track goals.
              </p>
            </div>
            <a
              href={trackUrl(CONFIG.calendlyLink, {
                placement: 'coach_mid',
                campaign: 'coach_mentorship',
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-display font-bold uppercase tracking-wider text-xs sm:text-sm transition-colors active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-amber-400"
            >
              <span>{CONFIG.cohort.primaryCtaLabel}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section
        id="faq"
        className="py-20 sm:py-28 px-4 sm:px-6 border-b border-zinc-200 dark:border-white/[0.08] scroll-mt-[calc(5rem+var(--safe-top))]"
      >
        <div className="max-w-3xl mx-auto">
          <div className="mb-12">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-2">
              Questions
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">FAQs</h2>
          </div>

          <div className="divide-y divide-zinc-200 dark:divide-white/[0.08] border-y border-zinc-200 dark:border-white/[0.08]">
            {COACH_FAQS.map((faq, i) => {
              const isOpen = openFaqIndex === i;
              const triggerId = `coach-faq-trigger-${i}`;
              const panelId = `coach-faq-panel-${i}`;
              return (
                <div key={faq.q}>
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaqIndex(isOpen ? null : i)}
                    className="w-full text-left py-5 flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-white rounded-lg"
                  >
                    <span className="font-display text-base sm:text-lg font-bold tracking-tight text-zinc-950 dark:text-white pr-2">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={cn(
                        'w-4 h-4 shrink-0 text-amber-700 dark:text-amber-400 transition-transform duration-150',
                        isOpen && 'rotate-180',
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    hidden={!isOpen}
                    className="pb-5 text-sm sm:text-base leading-relaxed text-zinc-600 dark:text-zinc-300"
                  >
                    {faq.a}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA + 3-Step Pre-Call Expectation Strip */}
      <section className="py-20 sm:py-28 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="mb-14">
            <div className="text-center mb-8">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-2">
                Enrollment Process
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                How enrollment works
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-px border border-zinc-200 dark:border-white/[0.08] rounded-2xl overflow-hidden bg-zinc-200 dark:bg-white/[0.08]">
              {ENROLLMENT_STEPS.map((item) => (
                <div key={item.step} className="p-6 bg-white dark:bg-[#09090b]">
                  <div className="font-mono text-xs tabular-nums text-amber-700 dark:text-amber-400 font-semibold mb-3">
                    {item.step}.
                  </div>
                  <h3 className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div ref={finalCtaRef} className="max-w-2xl mx-auto text-center">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-amber-700 dark:text-amber-400 mb-3 tabular-nums">
              {CONFIG.cohort.finalCtaKicker}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight mb-5">
              {CONFIG.cohort.finalCtaHeading}
            </h2>
            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 mb-10">
              {CONFIG.cohort.finalCtaBody}
            </p>
            <a
              href={trackUrl(CONFIG.calendlyLink, {
                placement: 'coach_final',
                campaign: 'coach_mentorship',
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 min-h-[52px] px-8 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-display font-bold uppercase tracking-wider text-xs sm:text-sm transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-amber-400"
            >
              <span>{CONFIG.cohort.primaryCtaLabel}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Mobile-Only Zero-Blur Sticky Bottom Conversion Bar (visible only between Hero CTA and Final CTA) */}
      <div
        aria-hidden={!showMobileStickyCta}
        className={cn(
          'md:hidden fixed inset-x-0 bottom-0 z-[260] border-t border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#09090b] px-4 pt-2 pb-[calc(0.5rem+var(--safe-bottom))] transition-transform duration-200',
          showMobileStickyCta
            ? 'translate-y-0 pointer-events-auto'
            : 'translate-y-full pointer-events-none',
        )}
      >
        <div className="max-w-md mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="font-mono text-[11px] font-semibold text-amber-700 dark:text-amber-400 truncate tabular-nums">
              {CONFIG.cohort.heroPillLabel}
            </div>
            <div className="text-xs text-zinc-600 dark:text-zinc-400 truncate">
              3-Month USPK Mentorship
            </div>
          </div>
          <a
            href={trackUrl(CONFIG.calendlyLink, {
              placement: 'coach_mobile_sticky',
              campaign: 'coach_mentorship',
            })}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={showMobileStickyCta ? 0 : -1}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-display font-bold uppercase tracking-wider text-xs transition-colors active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <span>{CONFIG.cohort.primaryCtaLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
