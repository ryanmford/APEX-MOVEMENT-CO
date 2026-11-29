import React from 'react';
import { Instagram, Youtube, Twitter } from 'lucide-react';
import type { EcosystemApp, PortfolioProject } from '../types';

export const CONFIG = {
  brand: 'Apex Movement',
  tagline: 'move better in the real world',
  subline: 'efficiency is the highest form of truth.',
  cta: 'Join Parkour Skool',
  skoolLink: 'https://www.skool.com/apexmovement/about?ref=ceaa23f64b494958924a0fe4b69e4be1',
  merchLink: 'https://shop.apexmovement.com/',
  blogLink: 'https://apexmovement.substack.com/',
  calendlyLink: 'https://calendly.com/apexmovement/coach',
  links: {
    hq: 'https://apexmovement.co',
    apw: 'https://ryanmford.github.io/apexparkourworld',
    speedRun: 'https://apexspeedrun.com',
    skillRun: 'https://apexskillrun.com',
    denver: 'https://apexdenver.com',
  },
  cohort: {
    spotsLeft: 0,
    totalSpots: 15,
    date: 'Oct 3',
    fullDate: 'October 3',
    endDate: 'January 3',
    nextCohort: 'Q1 2027',
    enrollmentDeadline: 'Sep 30',
    get bannerFull() {
      return `${this.fullDate.toUpperCase()} COHORT SOLD OUT; APPLY FOR ${this.nextCohort} COHORT`;
    },
    get bannerMedium() {
      return `${this.date.toUpperCase()} COHORT SOLD OUT; APPLY FOR ${this.nextCohort}`;
    },
    get bannerShort() {
      return `${this.date.toUpperCase()} SOLD OUT; APPLY FOR ${this.nextCohort}`;
    },
    get bannerAria() {
      return `${this.fullDate} cohort sold out; apply for ${this.nextCohort} cohort`;
    },
    get description() {
      return `Our ${this.fullDate} cohort sold out and runs through ${this.endDate}. Next cohort starts in ${this.nextCohort}. The waitlist is now open.`;
    },
  },
  socials: [
    { key: 'instagram', label: 'Instagram', url: 'https://instagram.com/apexmovement', icon: <Instagram size={18} aria-hidden="true" /> },
    { key: 'youtube', label: 'YouTube', url: 'https://youtube.com/apexmovement', icon: <Youtube size={18} aria-hidden="true" /> },
    { key: 'x', label: 'X', url: 'https://x.com/apexmvmnt', icon: <Twitter size={18} aria-hidden="true" /> },
  ],
};

export const SAME_AS_URLS = [
  'https://instagram.com/apexmovement',
  'https://youtube.com/apexmovement',
  'https://x.com/apexmvmnt',
  CONFIG.links.speedRun,
  CONFIG.links.skillRun,
  CONFIG.links.apw,
  CONFIG.links.denver,
];

export const ECOSYSTEM_APPS: EcosystemApp[] = [
  {
    id: 'hq',
    name: 'APEX MOVEMENT',
    shortName: 'HQ',
    tagline: 'Coaching collective, mentorship & ecosystem hub',
    url: CONFIG.links.hq,
    accent: 'neutral',
    isCurrent: true,
    supportsThemeParam: true,
  },
  {
    id: 'apw',
    name: 'APEX PARKOUR WORLD',
    shortName: 'APW',
    tagline: 'Global player belts (0–100+) & coach cert ledger',
    url: CONFIG.links.apw,
    accent: 'neutral',
    supportsThemeParam: true,
  },
  {
    id: 'speed',
    name: 'APEX SPEED RUN',
    shortName: 'Speed Run',
    tagline: 'Timed speed courses, splits & global spot map',
    url: CONFIG.links.speedRun,
    accent: 'blue',
    supportsThemeParam: true,
  },
  {
    id: 'skill',
    name: 'APEX SKILL RUN',
    shortName: 'Skill Run',
    tagline: 'LVL 1–100 parkour challenges, sends & setters',
    url: CONFIG.links.skillRun,
    accent: 'violet',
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
      'One public progression record for parkour players and coaches. Tracks Speed, Skill, and Style belts from 0 to 100+, Foundations proofs, and 4-track coaching certifications.',
    meta: 'Belts 0–100+ · Certs 0–400 · Open Record',
    ctaLabel: 'Open Ledger',
    href: CONFIG.links.apw,
    accent: 'neutral',
    supportsThemeParam: true,
    featured: true,
  },
  {
    id: 'speed',
    index: '02',
    category: 'Speed League',
    title: 'Apex Speed Run',
    summary:
      'Finding the fastest humans in real environments. Standardized outdoor time trials, Locomotive Quotient rankings, and an interactive world course map.',
    meta: 'Timed Courses · LQ Math · World Map',
    ctaLabel: 'Play Speed Run',
    href: CONFIG.links.speedRun,
    accent: 'blue',
    supportsThemeParam: true,
  },
  {
    id: 'skill',
    index: '03',
    category: 'Skill League',
    title: 'Apex Skill Run',
    summary:
      'Technical movement progression from foundational lines to world-class sends. 5-tier LVL 1–100 difficulty scale, verified video proofs, and community setters.',
    meta: 'LVL 1–100 · Verified Sends · Spot Directory',
    ctaLabel: 'Play Skill Run',
    href: CONFIG.links.skillRun,
    accent: 'violet',
    supportsThemeParam: true,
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
    meta: `350+ Alumni · 3-Month Cohort · ${CONFIG.cohort.nextCohort} Waitlist`,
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
      'Worldwide online training hub for athletes, artists, and coaches. Physics-based progressions, strength protocols, Foundations verification, and direct coaching feedback.',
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
