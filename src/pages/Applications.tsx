import { useCallback, useEffect, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { ApplicationDetailModal } from '../components/ApplicationDetailModal';
import { ApplicationTable } from '../components/ApplicationTable';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SearchBar } from '../components/SearchBar';
import {
  deleteApplication,
  extractApiError,
  fetchApplications,
} from '../services/api';
import {
  APPLICATION_STATUSES,
  type JobApplication,
  type SortOption,
} from '../types/application';
import { buildApplicationsCsv } from '../utils/formatters';

const STATUS_TABS = ['All', ...APPLICATION_STATUSES] as const;

export function Applications() {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sort, setSort] = useState<SortOption>('newest');

  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JobApplication | null>(null);
  const [deleting, setDeleting] = useState(false);

  const hasActiveFilters =
    search.trim() !== '' || statusFilter !== 'All' || sort !== 'newest';

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchApplications({
        search,
        status: statusFilter,
        sort,
      });
      setApplications(data);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sort]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadApplications();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [loadApplications]);

  function handleResetFilters() {
    setSearch('');
    setStatusFilter('All');
    setSort('newest');
  }

  function handleExportCsv() {
    if (applications.length === 0) return;
    const csv = buildApplicationsCsv(applications);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'careertrack-applications.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteApplication(deleteTarget._id);
      setDeleteTarget(null);
      await loadApplications();
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      {error && (
        <div
          role="alert"
          className="p-4 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-lg"
        >
          {error}
        </div>
      )}

      {/* Search, Sort & Export Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <SearchBar value={search} onChange={setSearch} />

          <div className="flex items-center gap-2.5 shrink-0">
            <label htmlFor="sort-applications" className="sr-only">
              Sort applications
            </label>
            <select
              id="sort-applications"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="flex-1 sm:flex-none h-10 px-3 text-sm text-slate-700 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="company">Sort: Company (A–Z)</option>
            </select>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={applications.length === 0}
              aria-label="Export applications as CSV"
              title="Export CSV"
              className="inline-flex items-center gap-1.5 h-10 px-3.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-40 whitespace-nowrap"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div
            role="group"
            aria-label="Filter applications by status"
            className="flex flex-wrap items-center gap-1.5"
          >
            {STATUS_TABS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="font-mono tabular-nums">
              Showing {applications.length}{' '}
              {applications.length === 1 ? 'application' : 'applications'}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset filters</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Applications Table */}
      <ApplicationTable
        applications={applications}
        loading={loading}
        emptyTitle={
          hasActiveFilters
            ? 'No applications match your filters'
            : 'No job applications recorded yet'
        }
        emptyDescription={
          hasActiveFilters
            ? 'Try adjusting your search query or clearing the selected status filter.'
            : 'Click Add Application to log your first internship or job role.'
        }
        showResetButton={hasActiveFilters}
        onResetFilters={handleResetFilters}
        onView={setSelectedApp}
        onDelete={setDeleteTarget}
      />

      <ApplicationDetailModal
        application={selectedApp}
        onClose={() => setSelectedApp(null)}
        onRequestDelete={setDeleteTarget}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete job application?"
        message={
          deleteTarget
            ? `Are you sure you want to permanently remove ${deleteTarget.company} – ${deleteTarget.role}?`
            : ''
        }
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
