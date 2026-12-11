import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ApplicationDetailModal } from '../components/ApplicationDetailModal';
import { ApplicationTable } from '../components/ApplicationTable';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatCard } from '../components/StatCard';
import { StatusCharts } from '../components/StatusCharts';
import {
  deleteApplication,
  extractApiError,
  fetchApplicationStats,
} from '../services/api';
import type { ApplicationStats, JobApplication } from '../types/application';

export function Dashboard() {
  const [stats, setStats] = useState<ApplicationStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JobApplication | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchApplicationStats();
      setStats(data);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteApplication(deleteTarget._id);
      setDeleteTarget(null);
      await loadStats();
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setDeleting(false);
    }
  }

  if (loading && !stats) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 bg-white border border-slate-200 rounded-xl p-5 animate-pulse"
            >
              <div className="h-4 w-24 bg-slate-100 rounded" />
              <div className="mt-5 h-8 w-14 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
          <div className="h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="bg-white border border-rose-200 rounded-xl p-6 text-center">
        <p className="text-sm font-medium text-rose-700">{error}</p>
        <button
          type="button"
          onClick={() => void loadStats()}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  if (!stats) return null;

  const activePipeline = stats.applied + stats.assessment + stats.interview;

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="p-4 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-lg"
        >
          {error}
        </div>
      )}

      {/* 6 Required Statistics Cards */}
      <section aria-label="Application statistics">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
          <StatCard label="Total Applications" value={stats.total} />
          <StatCard
            label="Applied"
            value={stats.applied}
            total={stats.total}
            tone="blue"
          />
          <StatCard
            label="Assessments"
            value={stats.assessment}
            total={stats.total}
            tone="amber"
          />
          <StatCard
            label="Interviews"
            value={stats.interview}
            total={stats.total}
            tone="indigo"
          />
          <StatCard
            label="Selected"
            value={stats.selected}
            total={stats.total}
            tone="emerald"
          />
          <StatCard
            label="Rejected"
            value={stats.rejected}
            total={stats.total}
            tone="rose"
          />
        </div>
      </section>

      {/* Activity Summary Strip */}
      <section className="bg-white border border-slate-200 rounded-xl px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
          <div>
            <span className="text-slate-500">Active pipeline: </span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {activePipeline}
            </span>
          </div>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">
            |
          </span>
          <div>
            <span className="text-slate-500">Progression rate: </span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {stats.responseRate}%
            </span>
          </div>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">
            |
          </span>
          <div>
            <span className="text-slate-500">Offers received: </span>
            <span className="font-mono font-semibold text-emerald-700 tabular-nums">
              {stats.selected}
            </span>
          </div>
        </div>

        <Link
          to="/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
        >
          <span>Manage all applications</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>

      {/* Recharts Visualizations */}
      <StatusCharts stats={stats} />

      {/* Recent Applications */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Recent Applications
            </h2>
            <p className="text-xs text-slate-500">
              Your five most recently submitted job applications
            </p>
          </div>
          <Link
            to="/applications"
            className="text-sm font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
          >
            View all
          </Link>
        </div>

        <ApplicationTable
          applications={stats.recentApplications}
          loading={loading}
          onView={setSelectedApp}
          onDelete={setDeleteTarget}
        />
      </section>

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
            ? `Are you sure you want to delete your ${deleteTarget.role} application at ${deleteTarget.company}? This action cannot be undone.`
            : ''
        }
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
