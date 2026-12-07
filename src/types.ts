export type EcosystemAccent = 'neutral' | 'orange' | 'blue' | 'violet' | 'amber';

export interface EcosystemApp {
  id: 'hq' | 'apw' | 'speed' | 'skill';
  name: string;
  url: string;
  accent: EcosystemAccent;
  isCurrent?: boolean;
  supportsThemeParam?: boolean;
}

export interface ProjectDeepLink {
  label: string;
  path: string;
}

export interface HeroClip {
  id: string;
  label: string;
  mp4: string;
  poster: string;
  fallbackGif: string;
  alt: string;
}

export interface PortfolioProject {
  id: string;
  index: string;
  category: string;
  title: string;
  summary: string;
  meta: string;
  statsLine?: string;
  ctaLabel: string;
  href: string;
  internal?: boolean;
  accent: EcosystemAccent;
  supportsThemeParam?: boolean;
  featured?: boolean;
  deepLinks?: ProjectDeepLink[];
}

export type GlobalModalType = 'about' | 'inquiries' | 'privacy' | 'terms';

export interface EcosystemPathwayLink {
  label: string;
  href: string;
  accent: EcosystemAccent;
  supportsThemeParam?: boolean;
  internal?: boolean;
}

export interface EcosystemPathwayStep {
  step: string;
  verb: string;
  title: string;
  summary: string;
  destinationLabel?: string;
  href?: string;
  internal?: boolean;
  supportsThemeParam?: boolean;
  accent: EcosystemAccent;
  links?: EcosystemPathwayLink[];
}

export interface EcosystemStatsSnapshot {
  syncedAt: string;
  apw: {
    players: number;
    coaches: number;
    setters: number;
    spots: number;
    clips: number;
    countries: number;
    cities: number;
  };
  speed: {
    players: number;
    courses: number;
    runs: number;
    countries: number;
    cities: number;
  };
  skill: {
    players: number;
    challenges: number;
    sends: number;
    countries: number;
    cities: number;
  };
}

export type UtmKey = 'utm_source' | 'utm_medium' | 'utm_campaign' | 'utm_content' | 'utm_term';
export type UtmParams = Partial<Record<UtmKey, string>>;

export interface CoachAlumni {
  name: string;
  cohort: string;
  role: string;
  metric: string;
  url: string;
}

export interface CoachTeamMember {
  name: string;
  role: string;
  credentials: string;
  focus: string;
  image: string;
  width: number;
  height: number;
  url: string;
  handle: string;
}

export interface ProgramModule {
  track: 'coaching' | 'business';
  title: string;
  description: string;
  timeline: string;
  iconKey: 'award' | 'medal' | 'zap' | 'users' | 'trending' | 'shield';
}

export interface FaqItem {
  q: string;
  a: string;
}
