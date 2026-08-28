export type ApplicationStatus =
  | 'SAVED'
  | 'APPLIED'
  | 'ASSESSMENT'
  | 'INTERVIEW'
  | 'OFFER'
  | 'REJECTED'
  | 'WITHDRAWN';

export type WorkMode = 'REMOTE' | 'HYBRID' | 'ONSITE';

export type JobType = 'FULL_TIME' | 'PART_TIME' | 'INTERNSHIP' | 'CONTRACT';

export const STATUS_COLUMNS: ApplicationStatus[] = [
  'SAVED',
  'APPLIED',
  'ASSESSMENT',
  'INTERVIEW',
  'OFFER',
  'REJECTED',
  'WITHDRAWN',
];

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  SAVED: 'Saved',
  APPLIED: 'Applied',
  ASSESSMENT: 'Assessment',
  INTERVIEW: 'Interview',
  OFFER: 'Offer',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn',
};

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface JobApplication {
  id: number;
  company: string;
  jobTitle: string;
  location?: string;
  workMode?: WorkMode;
  jobType?: JobType;
  salary?: number;
  jobUrl?: string;
  applicationDate: string;
  deadline?: string;
  status: ApplicationStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationFormData {
  company: string;
  jobTitle: string;
  location?: string;
  workMode?: WorkMode | '';
  jobType?: JobType | '';
  salary?: string;
  jobUrl?: string;
  applicationDate: string;
  deadline?: string;
  status?: ApplicationStatus;
  notes?: string;
}

export interface DashboardStatistics {
  total: number;
  saved: number;
  applied: number;
  assessment: number;
  interview: number;
  offer: number;
  rejected: number;
  withdrawn: number;
}

export interface DashboardResponse {
  user: User;
  statistics: DashboardStatistics;
  applications: JobApplication[];
}