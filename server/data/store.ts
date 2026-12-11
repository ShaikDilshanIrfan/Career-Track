import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { isMongoConnected } from '../config/db';
import { ApplicationModel, type IApplicationDocument } from '../models/Application';
import {
  computeApplicationStats,
  escapeRegex,
  filterAndSortApplications,
  type ApplicationInput,
  type ApplicationRecord,
  type ApplicationStats,
} from '../utils/validation';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DATA_FILE = path.join(DATA_DIR, 'applications.json');

const SEED_APPLICATIONS: ApplicationRecord[] = [
  {
    _id: '6751a1000000000000000001',
    company: 'Frigga Cloud Labs',
    role: 'Software Developer Intern',
    location: 'Bengaluru, India (Hybrid)',
    jobType: 'Internship',
    status: 'Interview',
    appliedDate: '2026-12-04T00:00:00.000Z',
    description:
      'Build full-stack web applications using MongoDB, Express, React, and Node.js. Collaborate with product engineers on REST APIs, database schemas, and UI dashboards.',
    notes: 'Completed technical take-home assessment. Final technical interview scheduled for next week.',
    createdAt: '2026-12-04T09:15:00.000Z',
    updatedAt: '2026-12-08T14:20:00.000Z',
  },
  {
    _id: '6751a1000000000000000002',
    company: 'Razorpay',
    role: 'Frontend Engineering Intern',
    location: 'Bengaluru, India',
    jobType: 'Internship',
    status: 'Assessment',
    appliedDate: '2026-12-02T00:00:00.000Z',
    description:
      'Develop accessible React checkout components, optimize bundle performance, and integrate payment telemetry APIs.',
    notes: 'Online coding assessment on React state management and JavaScript fundamentals due Friday.',
    createdAt: '2026-12-02T11:30:00.000Z',
    updatedAt: '2026-12-05T10:00:00.000Z',
  },
  {
    _id: '6751a1000000000000000003',
    company: 'Atlassian',
    role: 'Junior Full-Stack Developer',
    location: 'Remote',
    jobType: 'Full-time',
    status: 'Applied',
    appliedDate: '2026-12-06T00:00:00.000Z',
    description:
      'Work on Jira collaborative workflow boards, REST and GraphQL services, and automated integration test suites.',
    notes: 'Submitted application via campus referral. Follow up with recruiter in 7 days.',
    createdAt: '2026-12-06T16:45:00.000Z',
    updatedAt: '2026-12-06T16:45:00.000Z',
  },
  {
    _id: '6751a1000000000000000004',
    company: 'Zoho Corporation',
    role: 'Member Technical Staff – Backend',
    location: 'Chennai, India',
    jobType: 'Full-time',
    status: 'Selected',
    appliedDate: '2026-11-18T00:00:00.000Z',
    description:
      'Design scalable REST APIs, database indexing strategies, and high-throughput internal services.',
    notes: 'Cleared all 4 interview rounds. Offer letter received and under review.',
    createdAt: '2026-11-18T08:00:00.000Z',
    updatedAt: '2026-12-01T17:10:00.000Z',
  },
  {
    _id: '6751a1000000000000000005',
    company: 'Postman',
    role: 'API Platform Intern',
    location: 'Remote',
    jobType: 'Internship',
    status: 'Interview',
    appliedDate: '2026-11-26T00:00:00.000Z',
    description:
      'Enhance API testing workflows, workspace collections, and Node.js runtime tooling.',
    notes: 'System design and REST API architecture discussion went well; awaiting hiring manager sync.',
    createdAt: '2026-11-26T13:10:00.000Z',
    updatedAt: '2026-12-03T11:45:00.000Z',
  },
  {
    _id: '6751a1000000000000000006',
    company: 'Freshworks',
    role: 'Associate Software Engineer',
    location: 'Hyderabad, India',
    jobType: 'Full-time',
    status: 'Rejected',
    appliedDate: '2026-11-10T00:00:00.000Z',
    description:
      'Contribute to customer support CRM modules with React frontend and Node.js microservices.',
    notes: 'Feedback: strong frontend fundamentals, brush up on distributed caching concepts.',
    createdAt: '2026-11-10T10:20:00.000Z',
    updatedAt: '2026-11-22T09:30:00.000Z',
  },
  {
    _id: '6751a1000000000000000007',
    company: 'Vercel',
    role: 'Developer Experience Contractor',
    location: 'Remote',
    jobType: 'Contract',
    status: 'Applied',
    appliedDate: '2026-11-29T00:00:00.000Z',
    description:
      'Build starter templates, documentation examples, and deployment guides for modern JavaScript frameworks.',
    notes: 'Shared GitHub portfolio and MERN starter repository link.',
    createdAt: '2026-11-29T15:00:00.000Z',
    updatedAt: '2026-11-29T15:00:00.000Z',
  },
  {
    _id: '6751a1000000000000000008',
    company: 'Swiggy',
    role: 'UI Engineering Part-time Fellow',
    location: 'Bengaluru, India (Remote)',
    jobType: 'Part-time',
    status: 'Assessment',
    appliedDate: '2026-10-24T00:00:00.000Z',
    description:
      'Build responsive analytics views and design-system components for merchant partner portals.',
    notes: 'Submitted responsive table accessibility assignment.',
    createdAt: '2026-10-24T12:00:00.000Z',
    updatedAt: '2026-11-02T16:15:00.000Z',
  },
];

function serializeMongoDoc(doc: IApplicationDocument): ApplicationRecord {
  return {
    _id: String(doc._id),
    company: doc.company,
    role: doc.role,
    location: doc.location,
    jobType: doc.jobType,
    status: doc.status,
    appliedDate: new Date(doc.appliedDate).toISOString(),
    description: doc.description || '',
    notes: doc.notes || '',
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
  };
}

function generateObjectId(): string {
  return crypto.randomBytes(12).toString('hex');
}

async function ensureLocalFile(): Promise<ApplicationRecord[]> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as ApplicationRecord[];
    }
  } catch {
    // File does not exist yet; initialize with deterministic starter records.
  }
  await fs.writeFile(DATA_FILE, JSON.stringify(SEED_APPLICATIONS, null, 2), 'utf-8');
  return [...SEED_APPLICATIONS];
}

async function writeLocalFile(records: ApplicationRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(records, null, 2), 'utf-8');
}

export async function listApplications(params: {
  search?: string;
  status?: string;
  sort?: string;
}): Promise<ApplicationRecord[]> {
  if (isMongoConnected()) {
    const filter: Record<string, unknown> = {};
    if (params.status && params.status !== 'All') {
      filter.status = params.status;
    }
    if (params.search && params.search.trim()) {
      const safeRegex = new RegExp(escapeRegex(params.search.trim()), 'i');
      filter.$or = [
        { company: safeRegex },
        { role: safeRegex },
        { location: safeRegex },
      ];
    }

    let sortObj: Record<string, 1 | -1> = { appliedDate: -1, createdAt: -1 };
    if (params.sort === 'oldest') {
      sortObj = { appliedDate: 1, createdAt: 1 };
    } else if (params.sort === 'company') {
      sortObj = { company: 1 };
    }

    const docs = await ApplicationModel.find(filter).sort(sortObj).exec();
    return docs.map(serializeMongoDoc);
  }

  const all = await ensureLocalFile();
  return filterAndSortApplications(all, params);
}

export async function getStats(): Promise<ApplicationStats> {
  if (isMongoConnected()) {
    const docs = await ApplicationModel.find().sort({ appliedDate: -1 }).exec();
    return computeApplicationStats(docs.map(serializeMongoDoc));
  }

  const all = await ensureLocalFile();
  return computeApplicationStats(all);
}

export async function findApplicationById(
  id: string
): Promise<ApplicationRecord | null> {
  if (isMongoConnected()) {
    const doc = await ApplicationModel.findById(id).exec();
    return doc ? serializeMongoDoc(doc) : null;
  }

  const all = await ensureLocalFile();
  return all.find((item) => item._id === id) || null;
}

export async function insertApplication(
  input: ApplicationInput
): Promise<ApplicationRecord> {
  if (isMongoConnected()) {
    const created = await ApplicationModel.create({
      company: input.company,
      role: input.role,
      location: input.location,
      jobType: input.jobType,
      status: input.status,
      appliedDate: new Date(input.appliedDate),
      description: input.description,
      notes: input.notes,
    });
    return serializeMongoDoc(created);
  }

  const all = await ensureLocalFile();
  const now = new Date().toISOString();
  const record: ApplicationRecord = {
    _id: generateObjectId(),
    ...input,
    createdAt: now,
    updatedAt: now,
  };
  all.unshift(record);
  await writeLocalFile(all);
  return record;
}

export async function updateApplicationById(
  id: string,
  input: ApplicationInput
): Promise<ApplicationRecord | null> {
  if (isMongoConnected()) {
    const updated = await ApplicationModel.findByIdAndUpdate(
      id,
      {
        $set: {
          company: input.company,
          role: input.role,
          location: input.location,
          jobType: input.jobType,
          status: input.status,
          appliedDate: new Date(input.appliedDate),
          description: input.description,
          notes: input.notes,
        },
      },
      { new: true, runValidators: true }
    ).exec();
    return updated ? serializeMongoDoc(updated) : null;
  }

  const all = await ensureLocalFile();
  const index = all.findIndex((item) => item._id === id);
  if (index === -1) return null;

  const updated: ApplicationRecord = {
    ...all[index],
    ...input,
    updatedAt: new Date().toISOString(),
  };
  all[index] = updated;
  await writeLocalFile(all);
  return updated;
}

export async function removeApplicationById(
  id: string
): Promise<ApplicationRecord | null> {
  if (isMongoConnected()) {
    const deleted = await ApplicationModel.findByIdAndDelete(id).exec();
    return deleted ? serializeMongoDoc(deleted) : null;
  }

  const all = await ensureLocalFile();
  const index = all.findIndex((item) => item._id === id);
  if (index === -1) return null;

  const [removed] = all.splice(index, 1);
  await writeLocalFile(all);
  return removed;
}
