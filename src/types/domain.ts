export interface AdminPayload {
  sub: string;
  email: string;
  name: string;
}

export type ProjectCategory =
  | 'Enterprise'
  | 'NPM Library'
  | 'NPM / SDK'
  | 'Fintech'
  | 'Data Viz'
  | 'IoT / Systems';

export type ProjectStatus =
  | 'Production'
  | 'Published'
  | 'Enterprise'
  | 'Delivered'
  | 'Upcoming';

export type ProjectVisualType =
  | 'cfrs'
  | 'sfi'
  | 'lds'
  | 'ems'
  | 'scanner'
  | 'payment'
  | 'chart'
  | 'iot';

export interface MetricEntry {
  label: string;
  value: string;
}

export interface StatEntry {
  id: string;
  value: string;
  label: string;
  detail: string;
}

export interface EducationEntry {
  id: string;
  degree: string;
  specialization?: string;
  institution: string;
  period: string;
  note?: string;
}

export interface SkillEntry {
  name: string;
  level?: number;
  appliedIn: string;
}

export interface ContactPayload {
  name: string;
  email: string;
  message: string;
}

export interface SeedPortfolioShape {
  schemaVersion?: number;
  lastUpdated?: string;
  profile: Record<string, unknown> & { name?: string };
  stats?: StatEntry[];
  projects?: Array<Record<string, unknown>>;
  experience?: Array<Record<string, unknown>>;
  skillCategories?: Array<Record<string, unknown>>;
  education?: EducationEntry[];
  githubConfig?: Record<string, unknown>;
}
