export type EcosystemAccent = 'neutral' | 'blue' | 'violet' | 'amber';

export interface EcosystemApp {
  id: 'hq' | 'apw' | 'speed' | 'skill';
  name: string;
  shortName: string;
  tagline: string;
  url: string;
  accent: EcosystemAccent;
  isCurrent?: boolean;
  supportsThemeParam?: boolean;
}

export interface PortfolioProject {
  id: string;
  index: string;
  category: string;
  title: string;
  summary: string;
  meta: string;
  ctaLabel: string;
  href: string;
  internal?: boolean;
  accent: EcosystemAccent;
  supportsThemeParam?: boolean;
  featured?: boolean;
}

export interface CoachAlumni {
  name: string;
  cohort: string;
  metric: string;
  url: string;
}

export interface CoachTeamMember {
  name: string;
  role: string;
  credentials: string;
  focus: string;
  image: string;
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
