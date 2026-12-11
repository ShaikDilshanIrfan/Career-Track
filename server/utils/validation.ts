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

export const SORT_OPTIONS = ['newest', 'oldest', 'company'] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export interface ApplicationInput {
  company: string;
  role: string;
  location: string;
  jobType: JobType;
  status: ApplicationStatus;
  appliedDate: string;
  description: string;
  notes: string;
}

export interface ApplicationRecord extends ApplicationInput {
  _id: string;
  createdAt: string;
  updatedAt: string;
}

export interface ValidationResult {
  valid: boolean;
  data?: ApplicationInput;
  errors: Record<string, string>;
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
  recentApplications: ApplicationRecord[];
}

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

export function isValidObjectId(id: unknown): id is string {
  return typeof id === 'string' && OBJECT_ID_REGEX.test(id);
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function readSafeString(value: unknown): string | null {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return null;
  return value.trim();
}

export function validateApplicationPayload(payload: unknown): ValidationResult {
  const errors: Record<string, string> = {};

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return {
      valid: false,
      errors: { form: 'Request body must be a valid JSON object.' },
    };
  }

  const raw = payload as Record<string, unknown>;

  const company = readSafeString(raw.company);
  if (company === null) {
    errors.company = 'Company name must be a text string.';
  } else if (company.length === 0) {
    errors.company = 'Company name is required.';
  } else if (company.length > 120) {
    errors.company = 'Company name cannot exceed 120 characters.';
  }

  const role = readSafeString(raw.role);
  if (role === null) {
    errors.role = 'Job role must be a text string.';
  } else if (role.length === 0) {
    errors.role = 'Job role is required.';
  } else if (role.length > 120) {
    errors.role = 'Job role cannot exceed 120 characters.';
  }

  const location = readSafeString(raw.location);
  if (location === null) {
    errors.location = 'Location must be a text string.';
  } else if (location.length > 120) {
    errors.location = 'Location cannot exceed 120 characters.';
  }

  const rawJobType =
    raw.jobType === undefined || raw.jobType === '' ? 'Full-time' : raw.jobType;
  let jobType: JobType = 'Full-time';
  if (
    typeof rawJobType !== 'string' ||
    !(JOB_TYPES as readonly string[]).includes(rawJobType)
  ) {
    errors.jobType = `Job type must be one of: ${JOB_TYPES.join(', ')}.`;
  } else {
    jobType = rawJobType as JobType;
  }

  const rawStatus =
    raw.status === undefined || raw.status === '' ? 'Applied' : raw.status;
  let status: ApplicationStatus = 'Applied';
  if (
    typeof rawStatus !== 'string' ||
    !(APPLICATION_STATUSES as readonly string[]).includes(rawStatus)
  ) {
    errors.status = `Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`;
  } else {
    status = rawStatus as ApplicationStatus;
  }

  let appliedDateIso = new Date().toISOString();
  if (raw.appliedDate !== undefined && raw.appliedDate !== null && raw.appliedDate !== '') {
    if (typeof raw.appliedDate !== 'string') {
      errors.appliedDate = 'Applied date must be a valid date string.';
    } else {
      const parsed = new Date(raw.appliedDate);
      if (Number.isNaN(parsed.getTime())) {
        errors.appliedDate = 'Applied date is invalid.';
      } else {
        appliedDateIso = parsed.toISOString();
      }
    }
  }

  const description = readSafeString(raw.description);
  if (description === null) {
    errors.description = 'Job description must be a text string.';
  } else if (description.length > 3000) {
    errors.description = 'Job description cannot exceed 3,000 characters.';
  }

  const notes = readSafeString(raw.notes);
  if (notes === null) {
    errors.notes = 'Notes must be a text string.';
  } else if (notes.length > 2000) {
    errors.notes = 'Notes cannot exceed 2,000 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    data: {
      company: company!,
      role: role!,
      location: location || 'Remote',
      jobType,
      status,
      appliedDate: appliedDateIso,
      description: description || '',
      notes: notes || '',
    },
  };
}

export function filterAndSortApplications(
  items: ApplicationRecord[],
  options: { search?: string; status?: string; sort?: string }
): ApplicationRecord[] {
  const searchTerm = (options.search || '').trim().toLowerCase();
  const statusFilter = (options.status || '').trim();
  const sortMode: SortOption = (SORT_OPTIONS as readonly string[]).includes(
    options.sort || ''
  )
    ? (options.sort as SortOption)
    : 'newest';

  const filtered = items.filter((item) => {
    if (
      statusFilter &&
      statusFilter !== 'All' &&
      item.status !== statusFilter
    ) {
      return false;
    }
    if (searchTerm) {
      const matchesCompany = item.company.toLowerCase().includes(searchTerm);
      const matchesRole = item.role.toLowerCase().includes(searchTerm);
      const matchesLocation = item.location.toLowerCase().includes(searchTerm);
      return matchesCompany || matchesRole || matchesLocation;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sortMode === 'company') {
      return a.company.localeCompare(b.company, undefined, { sensitivity: 'base' });
    }
    const timeA = new Date(a.appliedDate).getTime();
    const timeB = new Date(b.appliedDate).getTime();
    if (sortMode === 'oldest') {
      return timeA - timeB;
    }
    return timeB - timeA;
  });
}

export function computeApplicationStats(
  items: ApplicationRecord[]
): ApplicationStats {
  const statusCounts: Record<ApplicationStatus, number> = {
    Applied: 0,
    Assessment: 0,
    Interview: 0,
    Selected: 0,
    Rejected: 0,
  };

  const jobTypeCounts: Record<JobType, number> = {
    Internship: 0,
    'Full-time': 0,
    'Part-time': 0,
    Contract: 0,
  };

  const monthlyMap = new Map<string, { label: string; count: number; sortKey: string }>();

  for (const app of items) {
    if (app.status in statusCounts) {
      statusCounts[app.status] += 1;
    }
    if (app.jobType in jobTypeCounts) {
      jobTypeCounts[app.jobType] += 1;
    }
    const d = new Date(app.appliedDate);
    if (!Number.isNaN(d.getTime())) {
      const year = d.getUTCFullYear();
      const monthIndex = d.getUTCMonth();
      const sortKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', {
        month: 'short',
        year: '2-digit',
        timeZone: 'UTC',
      });
      const existing = monthlyMap.get(sortKey);
      if (existing) {
        existing.count += 1;
      } else {
        monthlyMap.set(sortKey, { label, count: 1, sortKey });
      }
    }
  }

  const total = items.length;
  const progressed =
    statusCounts.Assessment + statusCounts.Interview + statusCounts.Selected;
  const responseRate = total > 0 ? Math.round((progressed / total) * 100) : 0;

  const recentApplications = [...items]
    .sort(
      (a, b) =>
        new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime()
    )
    .slice(0, 5);

  const monthlyActivity = Array.from(monthlyMap.values())
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .slice(-6)
    .map(({ label, count }) => ({ month: label, count }));

  return {
    total,
    applied: statusCounts.Applied,
    assessment: statusCounts.Assessment,
    interview: statusCounts.Interview,
    selected: statusCounts.Selected,
    rejected: statusCounts.Rejected,
    responseRate,
    statusDistribution: APPLICATION_STATUSES.map((status) => ({
      name: status,
      value: statusCounts[status],
    })),
    jobTypeDistribution: JOB_TYPES.map((type) => ({
      name: type,
      count: jobTypeCounts[type],
    })),
    monthlyActivity,
    recentApplications,
  };
}
