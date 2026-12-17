import React from 'react';
import ecosystemStatsJson from './ecosystem-stats.json';
import { ECOSYSTEM_URLS } from '../lib/apex-utils';
import type {
  EcosystemApp,
  EcosystemPathwayStep,
  EcosystemStatsSnapshot,
  HeroClip,
  PortfolioProject,
} from '../types';

export const ECOSYSTEM_STATS: EcosystemStatsSnapshot = ecosystemStatsJson;

const fmt = (n: number) => n.toLocaleString('en-US');

export interface CohortConfig {
  spotsLeft: number;
  totalSpots: number;
  date: string;
  fullDate: string;
  endDate: string;
  nextCohort: string;
  enrollmentDeadline: string;
  readonly bannerFull: string;
  readonly bannerMedium: string;
  readonly bannerShort: string;
  readonly bannerAria: string;
  readonly description: string;
  readonly heroPillLabel: string;
  readonly primaryCtaLabel: string;
  readonly activeCohortLabel: string;
  readonly finalCtaKicker: string;
  readonly finalCtaHeading: string;
  readonly finalCtaBody: string;
}

export function createCohortConfig(
  base: Pick<
    CohortConfig,
    'spotsLeft' | 'totalSpots' | 'date' | 'fullDate' | 'endDate' | 'nextCohort' | 'enrollmentDeadline'
  >,
): CohortConfig {
  return {
    ...base,
    get bannerFull() {
      if (this.spotsLeft > 0) {
        const spotWord = this.spotsLeft === 1 ? 'SPOT' : 'SPOTS';
        return `${this.spotsLeft} OF ${this.totalSpots} ${spotWord} LEFT FOR ${this.fullDate.toUpperCase()} COHORT · APPLY BY ${this.enrollmentDeadline.toUpperCase()}`;
      }
      return `${this.fullDate.toUpperCase()} COHORT SOLD OUT; APPLY FOR ${this.nextCohort} COHORT`;
    },
    get bannerMedium() {
      if (this.spotsLeft > 0) {
        const spotWord = this.spotsLeft === 1 ? 'SPOT' : 'SPOTS';
        return `${this.spotsLeft} ${spotWord} LEFT FOR ${this.date.toUpperCase()} COHORT · APPLY NOW`;
      }
      return `${this.date.toUpperCase()} COHORT SOLD OUT; APPLY FOR ${this.nextCohort}`;
    },
    get bannerShort() {
      if (this.spotsLeft > 0) {
        return `${this.spotsLeft}/${this.totalSpots} SPOTS LEFT · ${this.date.toUpperCase()}`;
      }
      return `${this.date.toUpperCase()} SOLD OUT; APPLY FOR ${this.nextCohort}`;
    },
    get bannerAria() {
      if (this.spotsLeft > 0) {
        return `${this.spotsLeft} of ${this.totalSpots} spots left for ${this.fullDate} cohort; apply by ${this.enrollmentDeadline}`;
      }
      return `${this.fullDate} cohort sold out; apply for ${this.nextCohort} cohort`;
    },
    get description() {
      if (this.spotsLeft > 0) {
        const spotWord = this.spotsLeft === 1 ? 'spot remains' : 'spots remain';
        return `${this.spotsLeft} of ${this.totalSpots} ${spotWord} for the ${this.fullDate} cohort (runs through ${this.endDate}). Applications close ${this.enrollmentDeadline}.`;
      }
      return `The ${this.fullDate} cohort sold out and runs through ${this.endDate}. Priority enrollment calls for the ${this.nextCohort} cohort are now open.`;
    },
    get heroPillLabel() {
      if (this.spotsLeft > 0) {
        return `${this.spotsLeft}/${this.totalSpots} Spots · ${this.date}`;
      }
      return `${this.nextCohort} Enrollment`;
    },
    get primaryCtaLabel() {
      return this.spotsLeft > 0 ? 'Apply Now' : `Apply for ${this.nextCohort}`;
    },
    get activeCohortLabel() {
      return this.spotsLeft > 0 ? this.fullDate : this.nextCohort;
    },
    get finalCtaKicker() {
      if (this.spotsLeft > 0) {
        const spotWord = this.spotsLeft === 1 ? 'Spot' : 'Spots';
        return `${this.spotsLeft} of ${this.totalSpots} ${spotWord} Left · ${this.fullDate}`;
      }
      return `Next Cohort · ${this.nextCohort}`;
    },
    get finalCtaHeading() {
      return `Secure your spot for ${this.activeCohortLabel}`;
    },
    get finalCtaBody() {
      if (this.spotsLeft > 0) {
        return `Cohorts are capped at ${this.totalSpots} to keep direct coaching feedback high. Apply by ${this.enrollmentDeadline} and book an intro call.`;
      }
      return `Cohorts are capped at ${this.totalSpots} to keep direct coaching feedback high. Book a 20-minute fit call now to lock priority enrollment for ${this.nextCohort}.`;
    },
  };
}

export const CONFIG = {
  brand: 'Apex Movement CO',
  cta: 'Join Parkour Skool',
  skoolLink: 'https://www.skool.com/apexmovement/about?ref=ceaa23f64b494958924a0fe4b69e4be1',
  merchLink: 'https://shop.apexmovement.com/',
  blogLink: 'https://apexmovement.substack.com/',
  calendlyLink: 'https://calendly.com/apexmovement/coach',
  links: ECOSYSTEM_URLS,
  cohort: createCohortConfig({
    spotsLeft: 0,
    totalSpots: 15,
    date: 'Oct 3',
    fullDate: 'October 3',
    endDate: 'January 3',
    nextCohort: 'Q1 2027',
    enrollmentDeadline: 'Sep 30',
  }),
  socials: [
    {
      key: 'instagram',
      label: 'Instagram',
      url: 'https://instagram.com/apexmovement',
      icon: (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      ),
    },
    {
      key: 'youtube',
      label: 'YouTube',
      url: 'https://youtube.com/apexmovement',
      icon: (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
          <path d="m10 15 5-3-5-3z" />
        </svg>
      ),
    },
    {
      key: 'x',
      label: 'X',
      url: 'https://x.com/apexmvmnt',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
  ],
};

export const HERO_CLIPS: HeroClip[] = [
  {
    id: 'rooftop-run',
    label: '01',
    mp4: '/media/apex-hero-1.mp4',
    poster: '/media/apex-hero-1.webp',
    fallbackGif:
      'https://assets.skool.com/f/0c9cb7a4934f4cb49036984b608de8ff/6b32f8106414469b8c5a2912216ab78df1df0c5669fb463fbd4018a2d95142a2.gif',
    alt: 'Apex athlete moving across rooftop architecture',
  },
  {
    id: 'stride-flow',
    label: '02',
    mp4: '/media/apex-hero-2.mp4',
    poster: '/media/apex-hero-2.webp',
    fallbackGif:
      'https://assets.skool.com/f/0c9cb7a4934f4cb49036984b608de8ff/7e442be4b6c24198a081b90338bc2f839dec9e3bd2354297a58e085da53ebacf.gif',
    alt: 'Apex athlete striding through an outdoor urban line',
  },
  {
    id: 'aerial-flip',
    label: '03',
    mp4: '/media/apex-hero-3.mp4',
    poster: '/media/apex-hero-3.webp',
    fallbackGif:
      'https://assets.skool.com/f/0c9cb7a4934f4cb49036984b608de8ff/5f256ddb9a5f4b9cb26db788a3bf0d30dd408047109545d8844ae7bc46cbefca.gif',
    alt: 'Apex athlete executing a flip over concrete ruins',
  },
];

export const ECOSYSTEM_APPS: EcosystemApp[] = [
  {
    id: 'hq',
    name: 'APEX MOVEMENT CO',
    url: CONFIG.links.hq,
    accent: 'neutral',
    isCurrent: true,
    supportsThemeParam: true,
  },
  {
    id: 'apw',
    name: 'APEX PARKOUR WORLD',
    url: CONFIG.links.apw,
    accent: 'neutral',
    supportsThemeParam: true,
  },
  {
    id: 'speed',
    name: 'APEX SPEED RUN',
    url: CONFIG.links.speedRun,
    accent: 'orange',
    supportsThemeParam: true,
  },
  {
    id: 'skill',
    name: 'APEX SKILL RUN',
    url: CONFIG.links.skillRun,
    accent: 'blue',
    supportsThemeParam: true,
  },
];

export const PORTFOLIO_APPS: PortfolioProject[] = [
  {
    id: 'apw',
    index: '01',
    category: 'Global Ledger',
    title: 'Apex Parkour World',
    summary:
      'One public progression record for parkour players, course setters, and coaches. Tracks the Level-Up System (0–100+) across Speed, Skill, and Free, Foundations proofs, a unified global spot map, and 4-track coaching certifications.',
    meta: 'Level-Up System 0–100+ · Certs 0–400 · Unified Spot Map',
    statsLine: `${fmt(ECOSYSTEM_STATS.apw.players)} players · ${fmt(ECOSYSTEM_STATS.apw.spots)} spots · ${fmt(ECOSYSTEM_STATS.apw.clips)} clips · ${fmt(ECOSYSTEM_STATS.apw.cities)} cities`,
    ctaLabel: 'Open Ledger',
    href: CONFIG.links.apw,
    accent: 'neutral',
    supportsThemeParam: true,
    featured: true,
    deepLinks: [
      { label: 'Players', path: '/players' },
      { label: 'Spot Map', path: '/map' },
      { label: 'Coach Certs', path: '/coaches' },
      { label: 'Hall of Fame', path: '/hof' },
    ],
  },
  {
    id: 'speed',
    index: '02',
    category: 'Speed League',
    title: 'Apex Speed Run',
    summary:
      'Finding the fastest humans in real environments. Standardized outdoor time trials, Locomotive Quotient rankings, and an interactive world course map.',
    meta: 'LVL 1–100 · Timed Courses · LQ Math · Video Lab',
    statsLine: `${fmt(ECOSYSTEM_STATS.speed.courses)} courses · ${fmt(ECOSYSTEM_STATS.speed.runs)} runs · ${fmt(ECOSYSTEM_STATS.speed.countries)} countries`,
    ctaLabel: 'Play Speed Run',
    href: CONFIG.links.speedRun,
    accent: 'orange',
    supportsThemeParam: true,
    deepLinks: [
      { label: 'Course Map', path: '/courses' },
      { label: 'Stats', path: '/rankings' },
      { label: 'Setters', path: '/setters' },
      { label: 'Video Lab', path: '/lab' },
    ],
  },
  {
    id: 'skill',
    index: '03',
    category: 'Skill League',
    title: 'Apex Skill Run',
    summary:
      'Technical movement progression from foundational lines to world-class sends. 5-tier LVL 1–100 difficulty scale, verified video proofs, and community setters.',
    meta: 'LVL 1–100 · Verified Sends · Spot Directory',
    statsLine: `${fmt(ECOSYSTEM_STATS.skill.challenges)} challenges · ${fmt(ECOSYSTEM_STATS.skill.sends)} sends · ${fmt(ECOSYSTEM_STATS.skill.countries)} countries`,
    ctaLabel: 'Play Skill Run',
    href: CONFIG.links.skillRun,
    accent: 'blue',
    supportsThemeParam: true,
    deepLinks: [
      { label: 'Challenges', path: '/challenges' },
      { label: 'Stats', path: '/rankings' },
      { label: 'Setters', path: '/setters' },
      { label: 'Hall of Fame', path: '/rankings?mode=hof' },
    ],
  },
];

export const ECOSYSTEM_PATHWAY: EcosystemPathwayStep[] = [
  {
    step: '01',
    verb: 'Train',
    title: 'Build foundations',
    summary:
      'Learn principle-based movement progressions, strength protocols, and Foundations benchmarks online or in Denver.',
    destinationLabel: 'Parkour Skool',
    href: CONFIG.skoolLink,
    accent: 'neutral',
  },
  {
    step: '02',
    verb: 'Compete',
    title: 'Test on real spots',
    summary:
      'Run standardized outdoor time trials on Speed Run or send LVL 1–100 technical challenges on Skill Run.',
    accent: 'orange',
    links: [
      {
        label: 'Speed Run',
        href: CONFIG.links.speedRun,
        accent: 'orange',
        supportsThemeParam: true,
      },
      {
        label: 'Skill Run',
        href: CONFIG.links.skillRun,
        accent: 'blue',
        supportsThemeParam: true,
      },
    ],
  },
  {
    step: '03',
    verb: 'Record',
    title: 'Level up on the ledger',
    summary:
      'Every verified clip builds your permanent Level-Up System profile across Speed, Skill, Free, and Setting.',
    destinationLabel: 'Apex Parkour World',
    href: CONFIG.links.apw,
    supportsThemeParam: true,
    accent: 'violet',
  },
  {
    step: '04',
    verb: 'Coach',
    title: 'Turn craft into a career',
    summary:
      'Earn USPK-accredited certifications and build a sustainable coaching practice in the 3-month mentorship.',
    destinationLabel: 'Coach Mentorship',
    href: '/coach',
    internal: true,
    accent: 'amber',
  },
];

export const PORTFOLIO_CORE: PortfolioProject[] = [
  {
    id: 'coach',
    index: '04',
    category: 'Mentorship & Certification',
    title: 'Apex Method Coach',
    summary:
      'Turn parkour mastery into a sustainable coaching career. 3-month mentorship combining USPK-accredited L1/L2 certifications with client acquisition and delivery systems.',
    meta: `350+ Alumni · 3-Month Cohort · ${CONFIG.cohort.heroPillLabel}`,
    ctaLabel: 'Explore Mentorship',
    href: '/coach',
    internal: true,
    accent: 'amber',
  },
  {
    id: 'skool',
    index: '05',
    category: 'Training Community',
    title: 'Apex Parkour Skool',
    summary:
      'Worldwide online training hub for athletes, artists, and coaches. Principle-based progressions, strength protocols, Foundations verification, and direct coaching feedback.',
    meta: 'Global Community · Curriculum · Foundations',
    ctaLabel: 'Join Skool',
    href: CONFIG.skoolLink,
    accent: 'neutral',
  },
  {
    id: 'denver',
    index: '06',
    category: 'Flagship Facility',
    title: 'Apex Denver',
    summary:
      'The original Apex parkour gym, established in 2009 in Denver, Colorado. Real-world training laboratory for classes, camps, events, and high-performance athletes.',
    meta: 'Est. 2009 · Denver, CO · In-Person Training',
    ctaLabel: 'Visit Apex Denver',
    href: CONFIG.links.denver,
    accent: 'neutral',
  },
];

export const PORTFOLIO_RESOURCES = [
  {
    title: 'Writing & Essays',
    subtitle: 'Long-form notes on coaching craft, biomechanics, and building movement businesses.',
    meta: 'Substack',
    href: CONFIG.blogLink,
    ctaLabel: 'Read Blog',
  },
  {
    title: 'Apparel & Gear',
    subtitle: 'Minimalist training apparel built for sessions on concrete, brick, and steel.',
    meta: 'Apex Shop',
    href: CONFIG.merchLink,
    ctaLabel: 'Shop Merch',
  },
  {
    title: 'Video Archive',
    subtitle: 'Over a decade of tutorials, breakdowns, and athlete spotlights.',
    meta: '100k+ Subscribers · YouTube',
    href: 'https://youtube.com/apexmovement',
    ctaLabel: 'Watch YouTube',
  },
];

export const INQUIRY_CHANNELS = [
  {
    title: 'Coach Mentorship & Certification',
    detail: 'Apply for the next 3-month cohort or book an intro call with the Apex coaching team.',
    ctaLabel: 'Book Intro Call',
    href: CONFIG.calendlyLink,
    external: true,
  },
  {
    title: 'Facility, Classes, & Private Events',
    detail: 'In-person classes, camps, and facility bookings at Apex Denver.',
    ctaLabel: 'Visit Apex Denver',
    href: CONFIG.links.denver,
    external: true,
  },
  {
    title: 'Online Training & Foundations Support',
    detail: 'Training feedback, curriculum questions, and Foundations verification inside Skool.',
    ctaLabel: 'Open Parkour Skool',
    href: CONFIG.skoolLink,
    external: true,
  },
  {
    title: 'Course & Ecosystem Sponsorships',
    detail:
      'Adopt an outdoor Speed Run course, sponsor a Skill Run challenge, or partner across the Apex Network.',
    ctaLabel: 'Email Sponsorships',
    href: 'mailto:apexmovement@gmail.com?subject=Apex%20Ecosystem%20Sponsorship%20Enquiry',
    external: false,
  },
  {
    title: 'Commercial, Stunt, Media, & Partnerships',
    detail:
      'Production briefs, stunt casting, coordination, brand campaigns, and press requests—routed directly to the Apex production desk.',
    ctaLabel: 'Email Production Desk',
    href: 'mailto:apexmovement@gmail.com?subject=Apex%20Commercial%20%26%20Stunt%20Inquiry',
    external: false,
  },
];
