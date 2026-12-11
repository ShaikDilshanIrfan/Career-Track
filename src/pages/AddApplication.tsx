import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApplicationForm } from '../components/ApplicationForm';
import { createApplication, extractApiError } from '../services/api';
import type { ApplicationFormData } from '../types/application';

export function AddApplication() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverFieldErrors, setServerFieldErrors] = useState<
    Record<string, string>
  >({});

  async function handleSubmit(data: ApplicationFormData) {
    setSubmitting(true);
    setServerError(null);
    setServerFieldErrors({});
    try {
      await createApplication(data);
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

  return (
    <div className="max-w-3xl">
      <ApplicationForm
        submitLabel="Save Application"
        submitting={submitting}
        serverError={serverError}
        serverFieldErrors={serverFieldErrors}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/applications')}
      />
    </div>
  );
}
