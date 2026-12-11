import { useState, type FormEvent } from 'react';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  type ApplicationFormData,
} from '../types/application';
import { toDateInputValue, validateApplicationForm } from '../utils/formatters';

interface ApplicationFormProps {
  initialData?: Partial<ApplicationFormData>;
  submitLabel: string;
  submitting: boolean;
  serverError?: string | null;
  serverFieldErrors?: Record<string, string>;
  onSubmit: (data: ApplicationFormData) => Promise<void>;
  onCancel: () => void;
}

export function ApplicationForm({
  initialData,
  submitLabel,
  submitting,
  serverError,
  serverFieldErrors,
  onSubmit,
  onCancel,
}: ApplicationFormProps) {
  const [form, setForm] = useState<ApplicationFormData>({
    company: initialData?.company || '',
    role: initialData?.role || '',
    location: initialData?.location || '',
    jobType: initialData?.jobType || 'Internship',
    status: initialData?.status || 'Applied',
    appliedDate: toDateInputValue(initialData?.appliedDate),
    description: initialData?.description || '',
    notes: initialData?.notes || '',
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const mergedErrors = { ...serverFieldErrors, ...fieldErrors };

  function handleChange<K extends keyof ApplicationFormData>(
    key: K,
    value: ApplicationFormData[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const errors = validateApplicationForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    await onSubmit({
      ...form,
      company: form.company.trim(),
      role: form.role.trim(),
      location: form.location.trim() || 'Remote',
      description: form.description.trim(),
      notes: form.notes.trim(),
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
    >
      {serverError && (
        <div
          role="alert"
          className="p-4 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-lg"
        >
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label
            htmlFor="company"
            className="block text-sm font-medium text-slate-700"
          >
            Company Name <span className="text-rose-600">*</span>
          </label>
          <input
            id="company"
            name="company"
            type="text"
            required
            maxLength={120}
            value={form.company}
            onChange={(e) => handleChange('company', e.target.value)}
            placeholder="e.g., Frigga Cloud Labs"
            aria-invalid={Boolean(mergedErrors.company)}
            aria-describedby={mergedErrors.company ? 'company-error' : undefined}
            className={`mt-1.5 block w-full h-10 px-3.5 text-sm text-slate-900 bg-white border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
              mergedErrors.company
                ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/20'
            }`}
          />
          {mergedErrors.company && (
            <p id="company-error" className="mt-1.5 text-xs text-rose-600">
              {mergedErrors.company}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="role"
            className="block text-sm font-medium text-slate-700"
          >
            Job Role <span className="text-rose-600">*</span>
          </label>
          <input
            id="role"
            name="role"
            type="text"
            required
            maxLength={120}
            value={form.role}
            onChange={(e) => handleChange('role', e.target.value)}
            placeholder="e.g., Software Developer Intern"
            aria-invalid={Boolean(mergedErrors.role)}
            aria-describedby={mergedErrors.role ? 'role-error' : undefined}
            className={`mt-1.5 block w-full h-10 px-3.5 text-sm text-slate-900 bg-white border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
              mergedErrors.role
                ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/20'
            }`}
          />
          {mergedErrors.role && (
            <p id="role-error" className="mt-1.5 text-xs text-rose-600">
              {mergedErrors.role}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="location"
            className="block text-sm font-medium text-slate-700"
          >
            Location
          </label>
          <input
            id="location"
            name="location"
            type="text"
            maxLength={120}
            value={form.location}
            onChange={(e) => handleChange('location', e.target.value)}
            placeholder="e.g., Bengaluru, India or Remote"
            className="mt-1.5 block w-full h-10 px-3.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-colors"
          />
          {mergedErrors.location && (
            <p className="mt-1.5 text-xs text-rose-600">
              {mergedErrors.location}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="jobType"
            className="block text-sm font-medium text-slate-700"
          >
            Job Type
          </label>
          <select
            id="jobType"
            name="jobType"
            value={form.jobType}
            onChange={(e) =>
              handleChange('jobType', e.target.value as ApplicationFormData['jobType'])
            }
            className="mt-1.5 block w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-colors"
          >
            {JOB_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {mergedErrors.jobType && (
            <p className="mt-1.5 text-xs text-rose-600">
              {mergedErrors.jobType}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="status"
            className="block text-sm font-medium text-slate-700"
          >
            Application Status
          </label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={(e) =>
              handleChange('status', e.target.value as ApplicationFormData['status'])
            }
            className="mt-1.5 block w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-colors"
          >
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          {mergedErrors.status && (
            <p className="mt-1.5 text-xs text-rose-600">
              {mergedErrors.status}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="appliedDate"
            className="block text-sm font-medium text-slate-700"
          >
            Applied Date
          </label>
          <input
            id="appliedDate"
            name="appliedDate"
            type="date"
            value={form.appliedDate}
            onChange={(e) => handleChange('appliedDate', e.target.value)}
            className="mt-1.5 block w-full h-10 px-3.5 text-sm font-mono text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-colors"
          />
          {mergedErrors.appliedDate && (
            <p className="mt-1.5 text-xs text-rose-600">
              {mergedErrors.appliedDate}
            </p>
          )}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="description"
            className="block text-sm font-medium text-slate-700"
          >
            Job Description
          </label>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {form.description.length}/3000
          </span>
        </div>
        <textarea
          id="description"
          name="description"
          rows={4}
          maxLength={3000}
          value={form.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Key responsibilities, required tech stack, or role highlights..."
          className="mt-1.5 block w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-colors"
        />
        {mergedErrors.description && (
          <p className="mt-1.5 text-xs text-rose-600">
            {mergedErrors.description}
          </p>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="notes"
            className="block text-sm font-medium text-slate-700"
          >
            Notes
          </label>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {form.notes.length}/2000
          </span>
        </div>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          maxLength={2000}
          value={form.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
          placeholder="Recruiter contacts, interview dates, follow-up reminders, or feedback..."
          className="mt-1.5 block w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-colors"
        />
        {mergedErrors.notes && (
          <p className="mt-1.5 text-xs text-rose-600">{mergedErrors.notes}</p>
        )}
      </div>

      <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
