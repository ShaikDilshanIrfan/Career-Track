import { useEffect } from 'react';
import { Calendar, MapPin, Pencil, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { JobApplication } from '../types/application';
import { formatDisplayDate } from '../utils/formatters';
import { StatusBadge } from './StatusBadge';

interface ApplicationDetailModalProps {
  application: JobApplication | null;
  onClose: () => void;
  onRequestDelete: (application: JobApplication) => void;
}

export function ApplicationDetailModal({
  application,
  onClose,
  onRequestDelete,
}: ApplicationDetailModalProps) {
  useEffect(() => {
    if (!application) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [application, onClose]);

  if (!application) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-xl">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-200">
          <div className="min-w-0">
            <h2
              id="detail-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              {application.company}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">{application.role}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <StatusBadge status={application.status} />
              <span>{application.jobType}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {application.location || 'Remote'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                Applied {formatDisplayDate(application.appliedDate)}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Job Description
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {application.description || 'No job description recorded yet.'}
            </p>
          </div>

          <div className="pt-4 border-t border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">
              Notes & Interview Updates
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {application.notes || 'No personal notes added yet.'}
            </p>
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 font-mono tabular-nums">
            <span>Created: {formatDisplayDate(application.createdAt)}</span>
            <span>Last updated: {formatDisplayDate(application.updatedAt)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 px-6 py-4 bg-slate-50 border-t border-slate-200 rounded-b-xl">
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestDelete(application);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-rose-700 bg-white border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Delete</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Close
            </button>
            <Link
              to={`/edit/${application._id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>Edit Application</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
