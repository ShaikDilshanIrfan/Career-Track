import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  type ApplicationFormData,
  type JobApplication,
} from '../types/application';

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function toDateInputValue(isoDate?: string): string {
  const date = isoDate ? new Date(isoDate) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  return date.toISOString().slice(0, 10);
}

export function validateApplicationForm(
  form: ApplicationFormData
): Record<string, string> {
  const errors: Record<string, string> = {};

  const company = form.company.trim();
  if (!company) {
    errors.company = 'Company name is required.';
  } else if (company.length > 120) {
    errors.company = 'Company name cannot exceed 120 characters.';
  }

  const role = form.role.trim();
  if (!role) {
    errors.role = 'Job role is required.';
  } else if (role.length > 120) {
    errors.role = 'Job role cannot exceed 120 characters.';
  }

  if (form.location.trim().length > 120) {
    errors.location = 'Location cannot exceed 120 characters.';
  }

  if (!(JOB_TYPES as readonly string[]).includes(form.jobType)) {
    errors.jobType = 'Please select a valid job type.';
  }

  if (!(APPLICATION_STATUSES as readonly string[]).includes(form.status)) {
    errors.status = 'Please select a valid application status.';
  }

  if (!form.appliedDate) {
    errors.appliedDate = 'Applied date is required.';
  } else if (Number.isNaN(new Date(form.appliedDate).getTime())) {
    errors.appliedDate = 'Please provide a valid date.';
  }

  if (form.description.length > 3000) {
    errors.description = 'Job description cannot exceed 3,000 characters.';
  }

  if (form.notes.length > 2000) {
    errors.notes = 'Notes cannot exceed 2,000 characters.';
  }

  return errors;
}

export function buildApplicationsCsv(records: JobApplication[]): string {
  const headers = [
    'Company',
    'Job Role',
    'Location',
    'Job Type',
    'Status',
    'Applied Date',
    'Notes',
  ];

  const escapeCsvCell = (value: string): string => {
    const clean = value.replace(/\r?\n/g, ' ');
    if (clean.includes(',') || clean.includes('"')) {
      return `"${clean.replace(/"/g, '""')}"`;
    }
    return clean;
  };

  const rows = records.map((app) =>
    [
      app.company,
      app.role,
      app.location,
      app.jobType,
      app.status,
      toDateInputValue(app.appliedDate),
      app.notes || '',
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}
