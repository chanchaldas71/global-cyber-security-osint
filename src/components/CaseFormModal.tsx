import { useEffect, useState, type FormEvent } from 'react';
import { Lock, Plus, Save, X } from 'lucide-react';
import { SERVICES, WORKSPACE_REGIONS } from '../data/osintData';
import type {
  CasePriority,
  CaseRisk,
  CaseStatus,
  InvestigationCase,
  ServiceId,
} from '../types';
import {
  CASE_PRIORITIES,
  CASE_RISKS,
  CASE_STATUSES,
  nowIsoTimestamp,
  todayDateString,
} from '../utils/workspaceStorage';

export interface CaseFormData {
  title: string;
  clientRef: string;
  category: ServiceId;
  status: CaseStatus;
  risk: CaseRisk;
  priority: CasePriority;
  region: string;
  dueDate: string;
  tags: string[];
  summary: string;
}

interface CaseFormModalProps {
  isOpen: boolean;
  editingCase: InvestigationCase | null;
  onClose: () => void;
  onSaveCase: (data: CaseFormData, existingId?: string) => void;
}

interface FormErrors {
  title?: string;
  summary?: string;
}

export function CaseFormModal({
  isOpen,
  editingCase,
  onClose,
  onSaveCase,
}: CaseFormModalProps) {
  const [title, setTitle] = useState('');
  const [clientRef, setClientRef] = useState('');
  const [category, setCategory] = useState<ServiceId>('background-check');
  const [status, setStatus] = useState<CaseStatus>('New');
  const [risk, setRisk] = useState<CaseRisk>('Medium');
  const [priority, setPriority] = useState<CasePriority>('Normal');
  const [region, setRegion] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [summary, setSummary] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingCase) {
      setTitle(editingCase.title);
      setClientRef(editingCase.clientRef);
      setCategory(editingCase.category);
      setStatus(editingCase.status);
      setRisk(editingCase.risk);
      setPriority(editingCase.priority);
      setRegion(editingCase.region === 'Unspecified' ? '' : editingCase.region);
      setDueDate(editingCase.dueDate);
      setTagsInput(editingCase.tags.join(', '));
      setSummary(editingCase.summary);
    } else {
      setTitle('');
      setClientRef('');
      setCategory('background-check');
      setStatus('New');
      setRisk('Medium');
      setPriority('Normal');
      setRegion('');
      setDueDate('');
      setTagsInput('');
      setSummary('');
    }
    setErrors({});
  }, [isOpen, editingCase]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    if (!title.trim()) {
      nextErrors.title = 'Please enter a case title.';
    }
    if (summary.trim().length < 8) {
      nextErrors.summary = 'Please provide a summary or research objective (at least 8 characters).';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const tags = Array.from(
      new Set(
        tagsInput
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      )
    );

    onSaveCase(
      {
        title: title.trim(),
        clientRef: clientRef.trim(),
        category,
        status,
        risk,
        priority,
        region: region.trim() || 'Unspecified',
        dueDate: dueDate.trim(),
        tags,
        summary: summary.trim(),
      },
      editingCase?.id
    );
    onClose();
  };

  const isEditing = Boolean(editingCase);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-form-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-lg bg-surface-container border border-outline p-6 lg:p-8 flex flex-col gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-outline pb-4">
          <div>
            <p className="font-mono text-[11px] text-cyan-accent">
              LOCAL-ONLY CASE RECORD · STORED IN THIS BROWSER
            </p>
            <h2
              id="case-form-modal-title"
              className="font-headline text-[22px] font-bold text-on-surface mt-1"
            >
              {isEditing ? `Edit Case (${editingCase?.id})` : 'Create New Case'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case form"
            className="w-10 h-10 rounded border border-outline flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="case-title-input" className="text-[13px] font-semibold text-on-surface">
                Case Title *
              </label>
              <input
                id="case-title-input"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                }}
                aria-invalid={Boolean(errors.title)}
                placeholder="e.g., Domain & Corporate Registry Review"
                className={`w-full px-3.5 py-2.5 rounded bg-surface border text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-cyan-accent ${
                  errors.title ? 'border-error' : 'border-outline'
                }`}
              />
              {errors.title && (
                <p role="alert" className="text-[12px] text-error">
                  {errors.title}
                </p>
              )}
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-on-surface">
                Client / Reference (optional)
              </span>
              <input
                type="text"
                value={clientRef}
                onChange={(e) => setClientRef(e.target.value)}
                placeholder="Internal ref, handle, or domain"
                className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline font-mono text-[13px] text-on-surface placeholder:font-body placeholder:text-on-surface-variant/60 focus:outline-none focus:border-cyan-accent"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-on-surface">Category / Service</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ServiceId)}
                className="w-full px-3 py-2.5 rounded bg-surface border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
              >
                {SERVICES.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-on-surface">Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as CaseStatus)}
                className="w-full px-3 py-2.5 rounded bg-surface border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
              >
                {CASE_STATUSES.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-on-surface">Risk</span>
              <select
                value={risk}
                onChange={(e) => setRisk(e.target.value as CaseRisk)}
                className="w-full px-3 py-2.5 rounded bg-surface border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
              >
                {CASE_RISKS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-on-surface">Priority</span>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as CasePriority)}
                className="w-full px-3 py-2.5 rounded bg-surface border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
              >
                {CASE_PRIORITIES.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-on-surface">Region</span>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full px-3 py-2.5 rounded bg-surface border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
              >
                <option value="">Unspecified</option>
                {WORKSPACE_REGIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-on-surface">
                Due Date / Deadline
              </span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded bg-surface border border-outline font-mono text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-on-surface">
                Tags (comma-separated)
              </span>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="domain, whois, registry"
                className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline text-[13px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-cyan-accent"
              />
            </label>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="case-summary-input" className="text-[13px] font-semibold text-on-surface">
              Summary / Description *
            </label>
            <textarea
              id="case-summary-input"
              rows={3}
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value);
                if (errors.summary) setErrors((prev) => ({ ...prev, summary: undefined }));
              }}
              aria-invalid={Boolean(errors.summary)}
              placeholder="Outline the lawful research scope, starting public identifiers, and context..."
              className={`w-full px-3.5 py-2.5 rounded bg-surface border text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-cyan-accent resize-y ${
                errors.summary ? 'border-error' : 'border-outline'
              }`}
            />
            {errors.summary && (
              <p role="alert" className="text-[12px] text-error">
                {errors.summary}
              </p>
            )}
          </div>

          {isEditing && editingCase && (
            <p className="font-mono text-[11px] text-on-surface-variant tabular-nums">
              Created: {editingCase.createdAt.slice(0, 10)} · Last updated:{' '}
              {editingCase.updatedAt.slice(0, 10)}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-outline">
            <span className="inline-flex items-center gap-1.5 text-[12px] text-on-surface-variant">
              <Lock className="w-3.5 h-3.5 text-cyan-accent" aria-hidden="true" />
              Saved locally in browser localStorage only
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded border border-outline text-[14px] font-semibold text-on-surface-variant hover:text-on-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-cyan-accent text-on-cyan-accent text-[14px] font-semibold hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
              >
                {isEditing ? (
                  <>
                    <Save className="w-4 h-4" aria-hidden="true" />
                    <span>Save Changes</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Create Case</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export function buildNewInvestigationCase(data: CaseFormData): InvestigationCase {
  const service = SERVICES.find((s) => s.id === data.category) ?? SERVICES[0];
  const now = nowIsoTimestamp();
  const datePart = todayDateString().replace(/-/g, '');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();

  return {
    id: `CASE-${datePart}-${rand}`,
    title: data.title,
    clientRef: data.clientRef,
    category: service.id,
    categoryLabel: service.title,
    status: data.status,
    risk: data.risk,
    priority: data.priority,
    region: data.region,
    summary: data.summary,
    dueDate: data.dueDate,
    tags: data.tags,
    createdAt: now,
    updatedAt: now,
    checklist: [],
    evidence: [],
    notes: [],
    activity: [
      {
        id: `act-${Date.now()}`,
        category: 'case',
        message: `Case created (${service.title}, status: ${data.status})`,
        timestamp: now,
      },
    ],
  };
}
