import mongoose, { Schema, type Document, type Model } from 'mongoose';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  type ApplicationStatus,
  type JobType,
} from '../utils/validation';

export interface IApplicationDocument extends Document {
  company: string;
  role: string;
  location: string;
  jobType: JobType;
  status: ApplicationStatus;
  appliedDate: Date;
  description: string;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const applicationSchema = new Schema<IApplicationDocument>(
  {
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    role: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      maxlength: [120, 'Job role cannot exceed 120 characters'],
    },
    location: {
      type: String,
      trim: true,
      default: 'Remote',
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    jobType: {
      type: String,
      enum: {
        values: JOB_TYPES,
        message: '{VALUE} is not a valid job type',
      },
      default: 'Full-time',
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: '{VALUE} is not a valid application status',
      },
      default: 'Applied',
    },
    appliedDate: {
      type: Date,
      required: [true, 'Applied date is required'],
      default: Date.now,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [3000, 'Job description cannot exceed 3,000 characters'],
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Notes cannot exceed 2,000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ company: 1, role: 1 });
applicationSchema.index({ status: 1, appliedDate: -1 });

export const ApplicationModel: Model<IApplicationDocument> =
  (mongoose.models.Application as Model<IApplicationDocument>) ||
  mongoose.model<IApplicationDocument>('Application', applicationSchema);
