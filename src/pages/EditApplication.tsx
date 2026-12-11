import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApplicationForm } from '../components/ApplicationForm';
import {
  extractApiError,
  fetchApplicationById,
  updateApplication,
} from '../services/api';
import type { ApplicationFormData, JobApplication } from '../types/application';

export function EditApplication() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [application, setApplication] = useState<JobApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverFieldErrors, setServerFieldErrors] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    if (!id) {
      setLoadError('Missing application ID.');
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const record = await fetchApplicationById(id!);
        if (!cancelled) {
          setApplication(record);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(extractApiError(err).message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleSubmit(data: ApplicationFormData) {
    if (!id) return;
    setSubmitting(true);
    setServerError(null);
    setServerFieldErrors({});
    try {
      await updateApplication(id, data);
      navigate('/applications');
    } catch (err) {
      const apiErr = extractApiError(err);
      setServerError(apiErr.message);
      if (apiErr.errors) {
        setServerFieldErrors(apiErr.errors);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-8 space-y-5 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-14 bg-slate-100 rounded-lg" />
          ))}
        </div>
        <div className="h-28 bg-slate-100 rounded-lg" />
      </div>
    );
  }

  if (loadError || !application) {
    return (
      <div className="max-w-xl bg-white border border-slate-200 rounded-xl p-8 text-center">
        <h2 className="text-base font-semibold text-slate-900">
          Unable to load application
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          {loadError || 'This application record could not be found.'}
        </p>
        <Link
          to="/applications"
          className="mt-5 inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
        >
          Back to My Applications
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <ApplicationForm
        initialData={application}
        submitLabel="Update Application"
        submitting={submitting}
        serverError={serverError}
        serverFieldErrors={serverFieldErrors}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/applications')}
      />
    </div>
  );
}
