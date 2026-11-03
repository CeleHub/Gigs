export const ROLES = ["fullstack", "frontend", "backend"] as const;

export type RoleCategory = (typeof ROLES)[number];

export const ROLE_LABELS: Record<RoleCategory, string> = {
  fullstack: "Full Stack",
  frontend: "Frontend",
  backend: "Backend",
};

export const PAGE_SIZE = 20;

export interface Job {
  id: number;
  source: string;
  title: string;
  company: string;
  roleCategory: RoleCategory;
  location: string | null;
  remote: boolean;
  jobType: string | null;
  description: string | null;
  applyUrl: string;
  sourceUrl: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string | null;
  salaryText: string | null;
  tags: string[];
  companyLogoUrl: string | null;
  postedAt: string | null;
  firstSeenAt: string;
  lastSeenAt: string;
}

export interface JobsPage {
  data: Job[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface FacetEntry {
  name: string;
  count: number;
}

export interface Facets {
  sources: FacetEntry[];
  roles: FacetEntry[];
  total: number;
}

export interface SourceReport {
  source: string;
  status: string;
  inserted?: number;
  updated?: number;
  error?: string;
}

export interface SyncStatus {
  running: boolean;
  startedAt: string | null;
  lastReport: {
    finishedAt: string;
    sources: SourceReport[];
  } | null;
}

export interface JobFilters {
  q?: string;
  role?: RoleCategory;
  source?: string;
  location?: string;
  remote?: "true" | "false";
  days?: number;
  page?: number;
}
