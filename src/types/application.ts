export const JOB_TYPES = [
  'Internship',
  'Full-time',
  'Part-time',
  'Contract',
] as const;

export type JobType = (typeof JOB_TYPES)[number];

export const APPLICATION_STATUSES = [
  'Applied',
  'Assessment',
  'Interview',
  'Selected',
  'Rejected',
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export type SortOption = 'newest' | 'oldest' | 'company';

export interface ApplicationFormData {
  company: string;
  role: string;
  location: string;
  jobType: JobType;
  status: ApplicationStatus;
  appliedDate: string;
  description: string;
  notes: string;
}

export interface JobApplication extends ApplicationFormData {
  _id: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationStats {
  total: number;
  applied: number;
  assessment: number;
  interview: number;
  selected: number;
  rejected: number;
  responseRate: number;
  statusDistribution: Array<{ name: ApplicationStatus; value: number }>;
  jobTypeDistribution: Array<{ name: JobType; count: number }>;
  monthlyActivity: Array<{ month: string; count: number }>;
  recentApplications: JobApplication[];
}

export interface ApiErrorShape {
  message: string;
  errors?: Record<string, string>;
}
