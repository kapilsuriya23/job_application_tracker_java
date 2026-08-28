import React, { useState } from 'react';
import { ApplicationFormData, JobApplication, JobType, WorkMode } from '../types';
import { applicationService } from '../services/applicationService';

interface Props {
  existing: JobApplication | null;
  onClose: () => void;
  onSaved: (isEdit: boolean) => void;
}

const emptyForm: ApplicationFormData = {
  company: '',
  jobTitle: '',
  location: '',
  workMode: '',
  jobType: '',
  salary: '',
  jobUrl: '',
  applicationDate: new Date().toISOString().slice(0, 10),
  deadline: '',
  status: 'SAVED',
  notes: '',
};

export default function AddApplicationModal({ existing, onClose, onSaved }: Props) {
  const [form, setForm] = useState<ApplicationFormData>(
    existing
      ? {
          company: existing.company,
          jobTitle: existing.jobTitle,
          location: existing.location || '',
          workMode: existing.workMode || '',
          jobType: existing.jobType || '',
          salary: existing.salary?.toString() || '',
          jobUrl: existing.jobUrl || '',
          applicationDate: existing.applicationDate.slice(0, 10),
          deadline: existing.deadline ? existing.deadline.slice(0, 10) : '',
          status: existing.status,
          notes: existing.notes || '',
        }
      : emptyForm
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  function update<K extends keyof ApplicationFormData>(key: K, value: ApplicationFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function validate(): boolean {
    const newErrors: Record<string, string> = {};
    if (!form.company.trim()) newErrors.company = 'Company is required';
    if (!form.jobTitle.trim()) newErrors.jobTitle = 'Job title is required';
    if (!form.applicationDate) newErrors.applicationDate = 'Application date is required';
    if (form.jobUrl && !/^https?:\/\/.+/.test(form.jobUrl)) {
      newErrors.jobUrl = 'Enter a valid URL starting with http(s)://';
    }
    if (form.salary && isNaN(Number(form.salary))) {
      newErrors.salary = 'Salary must be a number';
    }
    if (form.deadline && form.applicationDate && form.deadline < form.applicationDate) {
      newErrors.deadline = 'Deadline cannot be before application date';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (existing) {
        await applicationService.update(existing.id, form);
        onSaved(true);
      } else {
        await applicationService.create(form);
        onSaved(false);
      }
    } catch (err: any) {
      setApiError(err.response?.data?.message || 'Failed to save application');
    } finally {
      setSubmitting(false);
    }
  }

  const workModes: WorkMode[] = ['REMOTE', 'HYBRID', 'ONSITE'];
  const jobTypes: JobType[] = ['FULL_TIME', 'PART_TIME', 'INTERNSHIP', 'CONTRACT'];

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            {existing ? 'Edit Application' : 'Add Application'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700">✕</button>
        </div>

        {apiError && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Company *" error={errors.company}>
              <input
                className="input"
                value={form.company}
                onChange={(e) => update('company', e.target.value)}
              />
            </Field>
            <Field label="Job Title *" error={errors.jobTitle}>
              <input
                className="input"
                value={form.jobTitle}
                onChange={(e) => update('jobTitle', e.target.value)}
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Location">
              <input
                className="input"
                value={form.location}
                onChange={(e) => update('location', e.target.value)}
              />
            </Field>
            <Field label="Salary" error={errors.salary}>
              <input
                className="input"
                value={form.salary}
                onChange={(e) => update('salary', e.target.value)}
                placeholder="e.g. 60000"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Work Mode">
              <select
                className="input"
                value={form.workMode}
                onChange={(e) => update('workMode', e.target.value as WorkMode)}
              >
                <option value="">Select</option>
                {workModes.map((w) => (
                  <option key={w} value={w}>{w}</option>
                ))}
              </select>
            </Field>
            <Field label="Job Type">
              <select
                className="input"
                value={form.jobType}
                onChange={(e) => update('jobType', e.target.value as JobType)}
              >
                <option value="">Select</option>
                {jobTypes.map((j) => (
                  <option key={j} value={j}>{j}</option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Job URL" error={errors.jobUrl}>
            <input
              className="input"
              value={form.jobUrl}
              onChange={(e) => update('jobUrl', e.target.value)}
              placeholder="https://..."
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Application Date *" error={errors.applicationDate}>
              <input
                type="date"
                className="input"
                value={form.applicationDate}
                onChange={(e) => update('applicationDate', e.target.value)}
              />
            </Field>
            <Field label="Deadline" error={errors.deadline}>
              <input
                type="date"
                className="input"
                value={form.deadline}
                onChange={(e) => update('deadline', e.target.value)}
              />
            </Field>
          </div>

          <Field label="Status">
            <select
              className="input"
              value={form.status}
              onChange={(e) => update('status', e.target.value as any)}
            >
              {['SAVED', 'APPLIED', 'ASSESSMENT', 'INTERVIEW', 'OFFER', 'REJECTED', 'WITHDRAWN'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </Field>

          <Field label="Notes">
            <textarea
              className="input"
              rows={3}
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
            />
          </Field>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm rounded-md border border-gray-300 text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-sm rounded-md bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-medium"
            >
              {submitting ? 'Saving...' : existing ? 'Save Changes' : 'Add Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}