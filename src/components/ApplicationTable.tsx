import { Briefcase, Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { JobApplication } from '../types/application';
import { formatDisplayDate } from '../utils/formatters';
import { StatusBadge } from './StatusBadge';

interface ApplicationTableProps {
  applications: JobApplication[];
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  showResetButton?: boolean;
  onResetFilters?: () => void;
  onView: (application: JobApplication) => void;
  onDelete: (application: JobApplication) => void;
}

export function ApplicationTable({
  applications,
  loading = false,
  emptyTitle = 'No job applications found',
  emptyDescription = 'Start tracking your job search by logging your first application.',
  showResetButton = false,
  onResetFilters,
  onView,
  onDelete,
}: ApplicationTableProps) {
  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 space-y-3" aria-busy="true" aria-label="Loading applications">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-11 rounded-lg bg-slate-100 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl px-6 py-14 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Briefcase className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-900">
          {emptyTitle}
        </h3>
        <p className="mt-1.5 max-w-sm mx-auto text-sm text-slate-500">
          {emptyDescription}
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          {showResetButton && onResetFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Reset Filters
            </button>
          ) : (
            <Link
              to="/add"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add First Application</span>
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Desktop table view */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
              <th scope="col" className="py-3 pl-5 pr-3">
                Company
              </th>
              <th scope="col" className="py-3 px-3">
                Job Role
              </th>
              <th scope="col" className="py-3 px-3">
                Location
              </th>
              <th scope="col" className="py-3 px-3">
                Job Type
              </th>
              <th scope="col" className="py-3 px-3">
                Applied Date
              </th>
              <th scope="col" className="py-3 px-3">
                Status
              </th>
              <th scope="col" className="py-3 pl-3 pr-5 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {applications.map((app) => (
              <tr
                key={app._id}
                className="hover:bg-slate-50/80 transition-colors"
              >
                <td className="py-3.5 pl-5 pr-3 font-medium text-slate-900">
                  <button
                    type="button"
                    onClick={() => onView(app)}
                    className="text-left hover:text-blue-600 focus-visible:outline-none focus-visible:underline"
                  >
                    {app.company}
                  </button>
                </td>
                <td className="py-3.5 px-3 text-slate-700">{app.role}</td>
                <td className="py-3.5 px-3 text-slate-600">
                  {app.location || 'Remote'}
                </td>
                <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                  {app.jobType}
                </td>
                <td className="py-3.5 px-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                  {formatDisplayDate(app.appliedDate)}
                </td>
                <td className="py-3.5 px-3">
                  <StatusBadge status={app.status} />
                </td>
                <td className="py-3.5 pl-3 pr-5">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onView(app)}
                      aria-label={`View details for ${app.company} ${app.role}`}
                      title="View details"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <Link
                      to={`/edit/${app._id}`}
                      aria-label={`Edit ${app.company} ${app.role}`}
                      title="Edit application"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => onDelete(app)}
                      aria-label={`Delete ${app.company} ${app.role}`}
                      title="Delete application"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-rose-50 hover:text-rose-700 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked list view */}
      <div className="md:hidden divide-y divide-slate-200">
        {applications.map((app) => (
          <div key={app._id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => onView(app)}
                  className="text-left text-sm font-semibold text-slate-900 hover:text-blue-600"
                >
                  {app.company}
                </button>
                <p className="text-sm text-slate-600 truncate">{app.role}</p>
              </div>
              <StatusBadge status={app.status} />
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span>{app.location || 'Remote'}</span>
              <span aria-hidden="true">·</span>
              <span>{app.jobType}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {formatDisplayDate(app.appliedDate)}
              </span>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onView(app)}
                aria-label={`View details for ${app.company} ${app.role}`}
                className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>View</span>
              </button>
              <Link
                to={`/edit/${app._id}`}
                aria-label={`Edit ${app.company} ${app.role}`}
                className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </Link>
              <button
                type="button"
                onClick={() => onDelete(app)}
                aria-label={`Delete ${app.company} ${app.role}`}
                className="inline-flex items-center justify-center h-9 w-9 text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
