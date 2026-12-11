import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeApplicationStats,
  escapeRegex,
  filterAndSortApplications,
  isValidObjectId,
  validateApplicationPayload,
  type ApplicationRecord,
} from './validation';

const SAMPLE_RECORDS: ApplicationRecord[] = [
  {
    _id: '6751a1000000000000000001',
    company: 'Frigga Cloud Labs',
    role: 'Software Developer Intern',
    location: 'Bengaluru',
    jobType: 'Internship',
    status: 'Interview',
    appliedDate: '2026-12-04T00:00:00.000Z',
    description: 'MERN stack internship',
    notes: 'Round 2 scheduled',
    createdAt: '2026-12-04T00:00:00.000Z',
    updatedAt: '2026-12-04T00:00:00.000Z',
  },
  {
    _id: '6751a1000000000000000002',
    company: 'Atlassian',
    role: 'Backend Developer',
    location: 'Remote',
    jobType: 'Full-time',
    status: 'Applied',
    appliedDate: '2026-11-20T00:00:00.000Z',
    description: 'REST APIs',
    notes: '',
    createdAt: '2026-11-20T00:00:00.000Z',
    updatedAt: '2026-11-20T00:00:00.000Z',
  },
  {
    _id: '6751a1000000000000000003',
    company: 'Zoho',
    role: 'Full-Stack Engineer',
    location: 'Chennai',
    jobType: 'Full-time',
    status: 'Selected',
    appliedDate: '2026-12-08T00:00:00.000Z',
    description: 'Cloud suite',
    notes: 'Offer received',
    createdAt: '2026-12-08T00:00:00.000Z',
    updatedAt: '2026-12-08T00:00:00.000Z',
  },
];

test('validateApplicationPayload accepts valid input and trims fields', () => {
  const result = validateApplicationPayload({
    company: '  Frigga Cloud Labs  ',
    role: '  Software Developer Intern ',
    location: ' Remote ',
    jobType: 'Internship',
    status: 'Applied',
    appliedDate: '2026-12-10',
    description: 'Build MERN dashboard',
    notes: 'Submitted assessment',
  });

  assert.equal(result.valid, true);
  assert.equal(result.data?.company, 'Frigga Cloud Labs');
  assert.equal(result.data?.role, 'Software Developer Intern');
  assert.equal(result.data?.location, 'Remote');
});

test('validateApplicationPayload rejects missing required fields and invalid enums', () => {
  const result = validateApplicationPayload({
    company: '   ',
    role: '',
    jobType: 'Freelance',
    status: 'Pending',
    appliedDate: 'not-a-date',
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.company);
  assert.ok(result.errors.role);
  assert.ok(result.errors.jobType);
  assert.ok(result.errors.status);
  assert.ok(result.errors.appliedDate);
});

test('validateApplicationPayload rejects non-string operator objects', () => {
  const result = validateApplicationPayload({
    company: { $gt: '' },
    role: 'Developer',
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.company);
});

test('isValidObjectId validates 24-char hex MongoDB ObjectIds', () => {
  assert.equal(isValidObjectId('6751a1000000000000000001'), true);
  assert.equal(isValidObjectId('invalid-id'), false);
  assert.equal(isValidObjectId('6751a100000000000000000g'), false);
  assert.equal(isValidObjectId(12345), false);
});

test('escapeRegex neutralizes regex metacharacters', () => {
  assert.equal(escapeRegex('C++ (Intern).*?'), 'C\\+\\+ \\(Intern\\)\\.\\*\\?');
});

test('filterAndSortApplications supports search, status filter, and sorting', () => {
  const bySearch = filterAndSortApplications(SAMPLE_RECORDS, {
    search: 'frigga',
  });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].company, 'Frigga Cloud Labs');

  const byStatus = filterAndSortApplications(SAMPLE_RECORDS, {
    status: 'Selected',
  });
  assert.equal(byStatus.length, 1);
  assert.equal(byStatus[0].company, 'Zoho');

  const byCompany = filterAndSortApplications(SAMPLE_RECORDS, {
    sort: 'company',
  });
  assert.deepEqual(
    byCompany.map((r) => r.company),
    ['Atlassian', 'Frigga Cloud Labs', 'Zoho']
  );

  const byOldest = filterAndSortApplications(SAMPLE_RECORDS, {
    sort: 'oldest',
  });
  assert.equal(byOldest[0].company, 'Atlassian');
});

test('computeApplicationStats calculates totals, progression rate, and recent order', () => {
  const stats = computeApplicationStats(SAMPLE_RECORDS);
  assert.equal(stats.total, 3);
  assert.equal(stats.applied, 1);
  assert.equal(stats.interview, 1);
  assert.equal(stats.selected, 1);
  assert.equal(stats.assessment, 0);
  assert.equal(stats.rejected, 0);
  assert.equal(stats.responseRate, 67);
  assert.equal(stats.recentApplications[0].company, 'Zoho');
});
