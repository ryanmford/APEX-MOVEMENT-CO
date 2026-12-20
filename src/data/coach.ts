import { CONFIG } from './index';
import type { CoachAlumni, CoachTeamMember, FaqItem, ProgramModule } from '../types';

export const COACH_LASTMOD = '2026-12-19';

export const COACH_ALUMNI: CoachAlumni[] = [
  { name: 'Taylor Carpenter', cohort: 'Jul 2018', role: 'World Champion · Online Coach', metric: '640k Instagram', url: 'https://www.instagram.com/tlynncarpenter' },
  { name: 'Rafe Kelley', cohort: 'Nov 2013', role: 'Evolve Move Play Founder', metric: '58.7k Instagram', url: 'https://www.instagram.com/evolve.move.play' },
  { name: 'Rob Schihl', cohort: 'May 2012', role: 'World Champion · Apex Denver Owner', metric: '6.4k Instagram', url: 'https://www.instagram.com/apexdenver' },
  { name: 'Jonathan & Thomas Tapp', cohort: 'May 2012', role: 'Online Academy Founders', metric: '1.2M YouTube', url: 'https://www.youtube.com/@TappBrothers' },
  { name: 'Julie Angel', cohort: 'Oct 2017', role: 'PhD · Author & Educator', metric: '77.6k Instagram', url: 'https://www.instagram.com/julie_angel_phd_movementsnacks' },
  { name: 'Jimmy Davidson', cohort: 'Apr 2019', role: 'FiM Parkour Gym Founder', metric: '12.1k YouTube', url: 'https://www.youtube.com/@FiMParkourGym' },
  { name: 'Bob Reese', cohort: 'Jul 2014', role: 'Pro Athlete & Educator', metric: '10.4M YouTube', url: 'https://www.youtube.com/@bob_reese' },
  { name: 'Marlo Fisken', cohort: 'Nov 2013', role: 'Flow Movement Founder', metric: '125k Instagram', url: 'https://www.instagram.com/marlofisken' },
  { name: 'Olof Wood', cohort: 'Aug 2016', role: 'Pro Athlete & Coach', metric: '4.8k Instagram', url: 'https://www.instagram.com/olofwood' },
  { name: 'Mel McQueen', cohort: 'Mar 2023', role: 'Movement & Mobility Coach', metric: '68.7k Instagram', url: 'https://www.instagram.com/mel2toes' },
  { name: 'Paul Darnell', cohort: 'Jul 2013', role: 'Stunt Performer & Coach', metric: '21.5k Instagram', url: 'https://www.instagram.com/pauljdarnell' },
  { name: 'Koh Chen Pin', cohort: 'Oct 2017', role: 'Parkour Coach & Director', metric: '42.1k Instagram', url: 'https://www.instagram.com/deeenester' },
  { name: 'Renae Dambly', cohort: 'Nov 2012', role: 'World Cup Athlete & Coach', metric: '26.7k Instagram', url: 'https://www.instagram.com/renaedambly' },
  { name: 'Darryl Stingley', cohort: 'Aug 2016', role: 'Online Movement Coach', metric: '310k Instagram', url: 'https://www.instagram.com/iamwavezilla' },
  { name: 'Masa Suzuki', cohort: 'Mar 2017', role: 'Parkour & Ninja Coach', metric: '39.1k Instagram', url: 'https://www.instagram.com/shinobi_mover' },
  { name: 'Ken Kao', cohort: 'Nov 2013', role: 'MD · Movement Educator', metric: '25.4k Instagram', url: 'https://www.instagram.com/doctorkenpoleninja' },
  { name: 'Brandon Douglass', cohort: 'May 2012', role: 'Gym Director & Coach', metric: '9.1k Instagram', url: 'https://www.instagram.com/brandondouglass' },
  { name: 'Max Henry', cohort: 'Apr 2019', role: 'Parkour Educator & Writer', metric: '19.7k Instagram', url: 'https://www.instagram.com/maxhenryparkour' },
  { name: 'Kent Johns', cohort: 'Nov 2013', role: 'Unparalleled Movement Founder', metric: '32.6k YouTube', url: 'https://www.youtube.com/@UnparalleledMovement' },
  { name: 'Kristine Dietrich', cohort: 'Feb 2013', role: 'Certified Parkour Coach', metric: '4.4k Instagram', url: 'https://www.instagram.com/kristinehnry' },
  { name: 'Ross Allen', cohort: 'Aug 2017', role: 'Specialist Parkour Coach', metric: '11.8k Instagram', url: 'https://www.instagram.com/rossallenpk' },
  { name: 'Alan Connealy', cohort: 'Dec 2011', role: 'Parkour Gym & Event Director', metric: '6.8k Instagram', url: 'https://www.instagram.com/alanconnealy' },
  { name: 'Dylan Baker', cohort: 'Nov 2013', role: 'Head Coach & Route Setter', metric: '12.7k Instagram', url: 'https://www.instagram.com/dylanwellsbaker' },
  { name: 'Megan McQueen', cohort: 'Mar 2023', role: 'Strength & Movement Coach', metric: '7.6k Instagram', url: 'https://www.instagram.com/meganmcqueen_' },
  { name: 'Erica Madrid', cohort: 'Nov 2011', role: 'Movement & Dance Educator', metric: '23.5k Instagram', url: 'https://www.instagram.com/auraiyamadrid' },
  { name: 'Vinnie Coryell', cohort: 'Nov 2013', role: 'Stunt Athlete & Coach', metric: '7.95k Instagram', url: 'https://www.instagram.com/vinniecoryell' },
  { name: 'Brandee Laird', cohort: 'Mar 2015', role: 'Youth & Adult Movement Coach', metric: '2.8k Instagram', url: 'https://www.instagram.com/monkeemoves' },
  { name: 'Jamie Rahn', cohort: 'Jul 2012', role: 'Pro Ninja Athlete & Coach', metric: '52.1k Instagram', url: 'https://www.instagram.com/jamierahn' },
  { name: 'Dante Grazioli', cohort: 'Jul 2013', role: 'Parkour Coach & Athlete', metric: '10k YouTube', url: 'https://www.youtube.com/@grazida0276' },
  { name: 'Cory Storm Hollingsworth', cohort: 'Mar 2013', role: 'Certified Parkour Coach', metric: '4.5k Instagram', url: 'https://www.instagram.com/coryjumps' },
  { name: 'Travis Lee', cohort: 'Jul 2013', role: 'Movement Coach & Creator', metric: '10.7k Instagram', url: 'https://www.instagram.com/travisgrantlee' },
  { name: 'Amos Rendao', cohort: 'Dec 2011', role: 'Parkour Ukemi Founder', metric: '10.8k YouTube', url: 'https://www.youtube.com/@amosrendao' },
];

export const COHORT_COMMITMENT_SPECS = [
  '3–4 hrs/week',
  'Live + Recorded',
  `${CONFIG.cohort.totalSpots}-Coach Cap`,
  'USPK L1/L2 Included',
] as const;

export const COACH_OUTCOME_TRACKS = [
  {
    index: '01',
    title: 'Gym Owners & Directors',
    summary:
      'Standardize staff certifications, retention curriculum, and hybrid coaching offers without burning out on floor hours.',
    proof: 'Apex Denver · Freedom in Motion · Unparalleled Movement',
  },
  {
    index: '02',
    title: 'Online & Hybrid Coaches',
    summary:
      'Package technical parkour and strength assessment into structured 1-on-1 or cohort programs that decouple income from local gym shifts.',
    proof: 'Taylor Carpenter · Tapp Brothers · Darryl Stingley',
  },
  {
    index: '03',
    title: 'Method & Specialist Educators',
    summary:
      'Codify decades of movement research into workshops, retreats, books, and accredited specialty curricula.',
    proof: 'Evolve Move Play · Flow Movement · Parkour Ukemi',
  },
] as const;

export const ENROLLMENT_STEPS = [
  {
    step: '01',
    title: 'Book 20-Min Fit Call',
    detail: 'Pick a slot on Calendly and share your current coaching background, goals, and weekly schedule.',
  },
  {
    step: '02',
    title: 'Practice & Track Audit',
    detail: 'Map your L1/L2 certification path and identify the fastest revenue and delivery bottlenecks in your model.',
  },
  {
    step: '03',
    title: 'Cohort Onboarding',
    detail: `If aligned, lock one of the ${CONFIG.cohort.totalSpots} seats (3–4 hrs/week live + async) and start pre-cohort setup immediately.`,
  },
] as const;

export const COACH_METHOD_POINTS: string[] = [
  'Decouple your time from your income',
  'Package your unique movement philosophy',
  'Build a scalable digital curriculum',
  'Launch your high-ticket coaching offer',
  'Turn passive followers into dedicated students',
];

export const ASSISTANT_COACHES: CoachTeamMember[] = [
  {
    name: 'Taylor Carpenter',
    role: 'Assistant Coach',
    credentials: 'World Champion · 640k Instagram',
    focus: 'Speed parkour, content, marketing',
    image: '/taylor-carpenter.webp',
    width: 549,
    height: 747,
    url: 'https://www.instagram.com/tlynncarpenter',
    handle: '@tlynncarpenter',
  },
  {
    name: 'Autumn Goodridge',
    role: 'Assistant Coach',
    credentials: 'Apex Denver Owner',
    focus: 'Sales, leadership, business',
    image: '/autumn.webp',
    width: 640,
    height: 640,
    url: 'https://apexdenver.com',
    handle: 'apexdenver.com',
  },
  {
    name: 'Rob Schihl',
    role: 'Assistant Coach',
    credentials: 'World Champion · Apex Denver Owner',
    focus: 'Parkour, community, culture',
    image: '/rob.webp',
    width: 900,
    height: 872,
    url: 'https://www.instagram.com/apexdenver',
    handle: '@apexdenver',
  },
];

export const PROGRAM_MODULES: ProgramModule[] = [
  {
    track: 'coaching',
    iconKey: 'award',
    title: 'Apex L1 Parkour Coaching Certification',
    description:
      'Fundamental coaching certification for parkour coaches, accredited by the United States Parkour Association. The industry standard for safe, effective instruction.',
    timeline: 'Month 1',
  },
  {
    track: 'coaching',
    iconKey: 'medal',
    title: 'Apex L2 Parkour Coaching Certification',
    description:
      'Publicly available for the first time. Individualized programming, curriculum design, game design, content, branding, and online coaching tech.',
    timeline: 'Month 2',
  },
  {
    track: 'coaching',
    iconKey: 'zap',
    title: 'Apex Parkour Specialist Certifications',
    description:
      'Specialized certifications to develop and qualify expertise in specific disciplines of parkour training.',
    timeline: 'Month 3',
  },
  {
    track: 'business',
    iconKey: 'users',
    title: 'Attract',
    description:
      'Define your niche, build your offer, and create compelling educational content to attract your ideal clients.',
    timeline: 'Month 1',
  },
  {
    track: 'business',
    iconKey: 'trending',
    title: 'Convert',
    description:
      'Master the sales process to enroll qualified leads. Turn passive followers into committed paying clients.',
    timeline: 'Month 2',
  },
  {
    track: 'business',
    iconKey: 'shield',
    title: 'Deliver',
    description:
      'Deliver high-quality coaching and programming using proven templates, assessment systems, and retention workflows.',
    timeline: 'Month 3',
  },
];

export const COACH_FAQS: FaqItem[] = [
  {
    q: 'I already make good money as a coach. Why do I need the Apex Method?',
    a: 'Even successful coaches hit income and lifestyle ceilings. The Apex Method helps you move to premium pricing while working fewer hours. Many top graduates were already experienced coaches looking for the methodology that separates industry leaders.',
  },
  {
    q: 'How is the Apex Method different from other parkour certifications?',
    a: 'Most certifications only hand you information. This program teaches the complete Apex Method through implementation. You build your coaching practice inside the Apex ecosystem during the cohort with direct feedback from experienced mentors—graduating with a working practice, not just a certificate.',
  },
  {
    q: 'What exactly is the Apex Method?',
    a: 'It is a systematic framework for personalized parkour coaching: assess each client objectively, design longevity-first programs tailored to their goals and lifestyle, and deliver structured ongoing coaching that produces measurable progress.',
  },
  {
    q: 'Can I complete this while working part-time or full-time?',
    a: 'Yes. The cohort is built for working coaches. Live sessions are scheduled for working hours across time zones, and every session is recorded for asynchronous review.',
  },
  {
    q: "What if I've never used online coaching platforms before?",
    a: 'Guided setup is included. You receive tested templates and walkthroughs so you can operate modern coaching software confidently from week one.',
  },
  {
    q: 'Is this only for parkour coaches?',
    a: 'No. The methodology works for any movement coach delivering personalized instruction—in-person, online, or hybrid coaches, program directors, and gym owners.',
  },
  {
    q: 'What ongoing support do I get after graduation?',
    a: 'You keep access to the lifetime alumni community, ongoing business mentorship opportunities, and the core frameworks you will run across your career.',
  },
  {
    q: 'How quickly will I see results from implementing the Apex Method?',
    a: 'Most coaches begin implementing updated pricing and offer structure by week 4. Full methodology mastery and practice transformation typically compound over the 3–6 months following graduation.',
  },
  {
    q: "What if I don't have clients to practice the Apex Method on?",
    a: 'Case studies are provided, and you can connect with volunteer practice clients inside the ecosystem. Many coaches enroll their first paying clients during the cohort itself.',
  },
  {
    q: 'Can I coach online or in-person?',
    a: 'Both. The systems are built to support remote coaching, in-person sessions, or hybrid models cleanly.',
  },
];
