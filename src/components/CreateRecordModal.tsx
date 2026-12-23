import { useEffect, useState, type FormEvent } from 'react';
import { Lock, Plus, X } from 'lucide-react';
import { SERVICES, WORKSPACE_REGIONS } from '../data/osintData';
import type {
  CasePriorityRisk,
  CaseStatus,
  InvestigationCase,
  ServiceId,
} from '../types';

interface CreateRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateRecord: (record: InvestigationCase) => void;
}

interface RecordFormErrors {
  subjectLabel?: string;
  objective?: string;
}

export function CreateRecordModal({
  isOpen,
  onClose,
  onCreateRecord,
}: CreateRecordModalProps) {
  const [subjectLabel, setSubjectLabel] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [serviceId, setServiceId] = useState<ServiceId>('background-check');
  const [region, setRegion] = useState('');
  const [status, setStatus] = useState<CaseStatus>('Active');
  const [priorityRisk, setPriorityRisk] = useState<CasePriorityRisk>('Moderate');
  const [objective, setObjective] = useState('');
  const [initialNotes, setInitialNotes] = useState('');
  const [errors, setErrors] = useState<RecordFormErrors>({});

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: RecordFormErrors = {};

    if (!subjectLabel.trim()) {
      nextErrors.subjectLabel = 'Please enter a title or subject label.';
    }
    if (objective.trim().length < 8) {
      nextErrors.objective = 'Please enter an objective (at least 8 characters).';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const service = SERVICES.find((s) => s.id === serviceId) ?? SERVICES[0];
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);
    const timeStr = now.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    const shortRand = Math.random().toString(36).slice(2, 6).toUpperCase();

    const newRecord: InvestigationCase = {
      id: `LOCAL-${dateStr.replace(/-/g, '')}-${shortRand}`,
      subjectLabel: subjectLabel.trim(),
      identifier: identifier.trim(),
      serviceId: service.id,
      serviceLabel: service.title,
      region: region.trim() || 'Unspecified',
      status,
      priorityRisk,
      objective: objective.trim(),
      initialNotes: initialNotes.trim(),
      createdAt: dateStr,
      updatedAt: dateStr,
      findings: [],
      notes: initialNotes.trim()
        ? [{ id: `note-${Date.now()}`, text: initialNotes.trim(), timestamp: timeStr }]
        : [],
    };

    onCreateRecord(newRecord);
    setSubjectLabel('');
    setIdentifier('');
    setRegion('');
    setStatus('Active');
    setPriorityRisk('Moderate');
    setObjective('');
    setInitialNotes('');
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-record-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-lg bg-surface-container border border-outline p-6 lg:p-8 flex flex-col gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-outline pb-4">
          <div>
            <p className="font-mono text-[11px] text-cyan-accent">
              LOCAL WORKSPACE RECORD · SAVED IN THIS BROWSER ONLY
            </p>
            <h2
              id="create-record-title"
              className="font-headline text-[22px] font-bold text-on-surface mt-1"
            >
              Create Local Investigation Record
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close create record dialog"
            className="w-10 h-10 rounded border border-outline flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="record-subject" className="text-[13px] font-semibold text-on-surface">
                Title / Subject Label *
              </label>
              <input
                id="record-subject"
                type="text"
                value={subjectLabel}
                onChange={(e) => {
                  setSubjectLabel(e.target.value);
                  if (errors.subjectLabel) {
                    setErrors((prev) => ({ ...prev, subjectLabel: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.subjectLabel)}
                placeholder="e.g., Vendor Domain Review"
                className={`w-full px-3.5 py-2.5 rounded bg-surface border text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-cyan-accent ${
                  errors.subjectLabel ? 'border-error' : 'border-outline'
                }`}
              />
              {errors.subjectLabel && (
                <p role="alert" className="text-[12px] text-error">
                  {errors.subjectLabel}
                </p>
              )}
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-on-surface">
                Identifier / URL (optional)
              </span>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Domain, handle, or reference"
                className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline font-mono text-[13px] text-on-surface placeholder:font-body placeholder:text-on-surface-variant/60 focus:outline-none focus:border-cyan-accent"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-on-surface">Service</span>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value as ServiceId)}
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
              <span className="text-[13px] font-semibold text-on-surface">
                Region (optional)
              </span>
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
              <span className="text-[13px] font-semibold text-on-surface">Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as CaseStatus)}
                className="w-full px-3 py-2.5 rounded bg-surface border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
              >
                <option value="Active">Active</option>
                <option value="In Review">In Review</option>
                <option value="Completed">Completed</option>
                <option value="Archived">Archived</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-on-surface">Priority / Risk</span>
              <select
                value={priorityRisk}
                onChange={(e) => setPriorityRisk(e.target.value as CasePriorityRisk)}
                className="w-full px-3 py-2.5 rounded bg-surface border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
              >
                <option value="Low">Low</option>
                <option value="Moderate">Moderate</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </label>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="record-objective" className="text-[13px] font-semibold text-on-surface">
              Objective *
            </label>
            <textarea
              id="record-objective"
              rows={3}
              value={objective}
              onChange={(e) => {
                setObjective(e.target.value);
                if (errors.objective) setErrors((prev) => ({ ...prev, objective: undefined }));
              }}
              aria-invalid={Boolean(errors.objective)}
              placeholder="What question or public-source check is this local record tracking?"
              className={`w-full px-3.5 py-2.5 rounded bg-surface border text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-cyan-accent resize-y ${
                errors.objective ? 'border-error' : 'border-outline'
              }`}
            />
            {errors.objective && (
              <p role="alert" className="text-[12px] text-error">
                {errors.objective}
              </p>
            )}
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-on-surface">
              Initial Notes (optional)
            </span>
            <textarea
              rows={2}
              value={initialNotes}
              onChange={(e) => setInitialNotes(e.target.value)}
              placeholder="Initial context, source links to inspect, or reminders..."
              className="w-full px-3.5 py-2.5 rounded bg-surface border border-outline text-[14px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-cyan-accent resize-y"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-outline">
            <span className="inline-flex items-center gap-1.5 text-[12px] text-on-surface-variant">
              <Lock className="w-3.5 h-3.5 text-cyan-accent" aria-hidden="true" />
              Stored locally in your browser via localStorage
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
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Create Record</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
