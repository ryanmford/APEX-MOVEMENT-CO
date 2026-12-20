import ecosystemStatsJson from './ecosystem-stats.json';
import { ECOSYSTEM_URLS } from '../lib/urls';
import type {
  EcosystemApp,
  EcosystemStatsSnapshot,
  HeroClip,
  PortfolioProject,
  SocialLink,
} from '../types';

export const ECOSYSTEM_STATS: EcosystemStatsSnapshot = ecosystemStatsJson;

const syncedYear = new Date(ECOSYSTEM_STATS.syncedAt).getUTCFullYear();
export const COPYRIGHT_YEAR = Number.isFinite(syncedYear) && syncedYear >= 2026 ? syncedYear : 2026;

const fmt = (n: number) => n.toLocaleString('en-US');

export interface CohortConfig {
  spotsLeft: number;
  totalSpots: number;
  date: string;
  fullDate: string;
  endDate: string;
  nextCohort: string;
  enrollmentDeadline?: string;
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
    get description() {
      const deadlineNote = this.enrollmentDeadline
        ? ` Applications close ${this.enrollmentDeadline}.`
        : '';
      if (this.spotsLeft >= this.totalSpots) {
        return `Enrollment for the ${this.fullDate} cohort (runs through ${this.endDate}) is capped at ${this.totalSpots} coaches.${deadlineNote}`;
      }
      if (this.spotsLeft > 0) {
        const spotWord = this.spotsLeft === 1 ? 'spot remains' : 'spots remain';
        return `${this.spotsLeft} of ${this.totalSpots} ${spotWord} for the ${this.fullDate} cohort (runs through ${this.endDate}).${deadlineNote}`;
      }
      return `The ${this.fullDate} cohort sold out and runs through ${this.endDate}. Priority enrollment calls for the ${this.nextCohort} cohort are now open.`;
    },
    get heroPillLabel() {
      if (this.spotsLeft >= this.totalSpots) {
        return `${this.totalSpots} Max · ${this.date}`;
      }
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
      if (this.spotsLeft >= this.totalSpots) {
        return `${this.totalSpots}-Coach Cap · ${this.fullDate}`;
      }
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
      if (this.spotsLeft >= this.totalSpots) {
        return `Cohorts are capped at ${this.totalSpots} to keep direct coaching feedback high. Apply and book an intro call for the ${this.fullDate} cohort.`;
      }
      if (this.spotsLeft > 0) {
        const deadlineClause = this.enrollmentDeadline
          ? ` Apply by ${this.enrollmentDeadline} and book an intro call.`
          : ' Apply and book an intro call.';
        return `Cohorts are capped at ${this.totalSpots} to keep direct coaching feedback high.${deadlineClause}`;
      }
      return `Cohorts are capped at ${this.totalSpots} to keep direct coaching feedback high. Book a 20-minute fit call now to lock priority enrollment for ${this.nextCohort}.`;
    },
  };
}

export const SOCIAL_LINKS: readonly SocialLink[] = [
  { key: 'instagram', label: 'Instagram', url: 'https://instagram.com/apexmovement' },
  { key: 'youtube', label: 'YouTube', url: 'https://youtube.com/apexmovement' },
  { key: 'x', label: 'X', url: 'https://x.com/apexmvmnt' },
] as const;

export const CONFIG = {
  brand: 'Apex Movement CO',
  cta: 'Join Parkour Skool',
  skoolLink: 'https://www.skool.com/apexmovement/about?ref=ceaa23f64b494958924a0fe4b69e4be1',
  merchLink: 'https://shop.apexmovement.com/',
  blogLink: 'https://apexmovement.substack.com/',
  calendlyLink: 'https://calendly.com/apexmovement/coach',
  links: ECOSYSTEM_URLS,
  cohort: createCohortConfig({
    spotsLeft: 20,
    totalSpots: 20,
    date: 'Feb 20',
    fullDate: 'February 20, 2027',
    endDate: 'May 20, 2027',
    nextCohort: 'Q2 2027',
  }),
  socials: SOCIAL_LINKS,
};

export const HERO_CLIPS: HeroClip[] = [
  {
    id: 'rooftop-run',
    label: '01',
    mp4: '/media/apex-hero-1.mp4',
    poster: '/media/apex-hero-1.webp',
    alt: 'Apex athlete moving across rooftop architecture',
  },
  {
    id: 'stride-flow',
    label: '02',
    mp4: '/media/apex-hero-2.mp4',
    poster: '/media/apex-hero-2.webp',
    alt: 'Apex athlete striding through an outdoor urban line',
  },
  {
    id: 'aerial-flip',
    label: '03',
    mp4: '/media/apex-hero-3.mp4',
    poster: '/media/apex-hero-3.webp',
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
