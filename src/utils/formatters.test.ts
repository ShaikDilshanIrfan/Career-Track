import assert from 'node:assert/strict';
import test from 'node:test';
import type { JobApplication } from '../types/application';
import {
  buildApplicationsCsv,
  formatDisplayDate,
  toDateInputValue,
  validateApplicationForm,
} from './formatters';

test('formatDisplayDate formats ISO date strings cleanly', () => {
  assert.equal(formatDisplayDate('2026-12-04T00:00:00.000Z'), 'Dec 4, 2026');
  assert.equal(formatDisplayDate('invalid'), '—');
});

test('toDateInputValue extracts YYYY-MM-DD', () => {
  assert.equal(toDateInputValue('2026-12-04T15:30:00.000Z'), '2026-12-04');
});

test('validateApplicationForm requires company and role', () => {
  const errors = validateApplicationForm({
    company: '',
    role: '   ',
    location: 'Remote',
    jobType: 'Internship',
    status: 'Applied',
    appliedDate: '2026-12-10',
    description: '',
    notes: '',
  });

  assert.ok(errors.company);
  assert.ok(errors.role);
  assert.equal(errors.location, undefined);
});

test('buildApplicationsCsv generates properly escaped CSV rows', () => {
  const rows: JobApplication[] = [
    {
      _id: '6751a1000000000000000001',
      company: 'Acme, Inc.',
      role: 'Software "Core" Intern',
      location: 'Remote',
      jobType: 'Internship',
      status: 'Interview',
      appliedDate: '2026-12-04T00:00:00.000Z',
      description: '',
      notes: 'Line 1\nLine 2',
      createdAt: '2026-12-04T00:00:00.000Z',
      updatedAt: '2026-12-04T00:00:00.000Z',
    },
  ];

  const csv = buildApplicationsCsv(rows);
  const lines = csv.split('\n');
  assert.equal(lines.length, 2);
  assert.match(lines[1], /^"Acme, Inc\.","Software ""Core"" Intern"/);
  assert.match(lines[1], /Line 1 Line 2$/);
});
