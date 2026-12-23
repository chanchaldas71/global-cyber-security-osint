import { useEffect, useState, type FormEvent } from 'react';
import {
  Archive,
  CheckCircle2,
  Circle,
  Download,
  Plus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CaseFinding,
  CasePriorityRisk,
  CaseStatus,
  InvestigationCase,
} from '../types';

interface CaseDossierDrawerProps {
  investigation: InvestigationCase | null;
  onClose: () => void;
  onUpdateStatus: (caseId: string, status: CaseStatus) => void;
  onUpdatePriorityRisk: (caseId: string, priorityRisk: CasePriorityRisk) => void;
  onToggleFindingVerified: (caseId: string, findingId: string) => void;
  onAddFinding: (
    caseId: string,
    finding: Omit<CaseFinding, 'id' | 'timestamp'>
  ) => void;
  onAddNote: (caseId: string, text: string) => void;
  onDeleteCase: (caseId: string) => void;
  onExportCase: (investigation: InvestigationCase) => void;
}

const STATUS_OPTIONS: CaseStatus[] = ['Active', 'In Review', 'Completed', 'Archived'];
const RISK_OPTIONS: CasePriorityRisk[] = ['Low', 'Moderate', 'High', 'Critical'];

function riskLabelColor(risk: CasePriorityRisk) {
  switch (risk) {
    case 'Critical':
      return 'text-error';
    case 'High':
      return 'text-warning';
    case 'Moderate':
      return 'text-cyan-accent';
    case 'Low':
      return 'text-success';
  }
}

export function CaseDossierDrawer({
  investigation,
  onClose,
  onUpdateStatus,
  onUpdatePriorityRisk,
  onToggleFindingVerified,
  onAddFinding,
  onAddNote,
  onDeleteCase,
  onExportCase,
}: CaseDossierDrawerProps) {
  const [noteInput, setNoteInput] = useState('');
  const [showAddFinding, setShowAddFinding] = useState(false);
  const [findingTitle, setFindingTitle] = useState('');
  const [findingSource, setFindingSource] = useState('');
  const [findingSummary, setFindingSummary] = useState('');
  const [findingError, setFindingError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
    setConfirmArchive(false);
    setShowAddFinding(false);
    setFindingError('');
    setNoteInput('');
  }, [investigation?.id]);

  useEffect(() => {
    if (!investigation) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [investigation, onClose]);

  if (!investigation) return null;

  const handleNoteSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    onAddNote(investigation.id, trimmed);
    setNoteInput('');
  };

  const handleFindingSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!findingTitle.trim() || !findingSummary.trim()) {
      setFindingError('Please provide both a finding/task title and summary.');
      return;
    }
    onAddFinding(investigation.id, {
      title: findingTitle.trim(),
      sourceRef: findingSource.trim() || 'User-entered note',
      summary: findingSummary.trim(),
      verified: false,
    });
    setFindingTitle('');
    setFindingSource('');
    setFindingSummary('');
    setFindingError('');
    setShowAddFinding(false);
  };

  const verifiedCount = investigation.findings.filter((f) => f.verified).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-drawer-title"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-2xl h-full overflow-y-auto bg-surface-container border-l border-outline flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-10 bg-surface-container/95 backdrop-blur-md border-b border-outline px-6 py-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] font-mono text-on-surface-variant">
              <span className="text-cyan-accent font-medium">{investigation.id}</span>
              <span className="text-outline" aria-hidden="true">·</span>
              <span>{investigation.region}</span>
              <span className="text-outline" aria-hidden="true">·</span>
              <span className="tabular-nums">Updated {investigation.updatedAt}</span>
            </div>
            <h2
              id="dossier-drawer-title"
              className="font-headline text-[20px] lg:text-[22px] font-bold text-on-surface mt-1 truncate"
            >
              {investigation.subjectLabel}
            </h2>
            {investigation.identifier && (
              <p className="font-mono text-[13px] text-on-surface-variant mt-0.5 truncate">
                {investigation.identifier}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close record details"
            className="w-10 h-10 rounded border border-outline flex items-center justify-center text-on-surface-variant hover:text-on-surface shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 px-6 py-6 flex flex-col gap-7">
          {/* Status / Priority / Service Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 border-b border-outline">
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] text-on-surface-variant">LOCAL STATUS</span>
              <select
                value={investigation.status}
                onChange={(e) =>
                  onUpdateStatus(investigation.id, e.target.value as CaseStatus)
                }
                className="px-3 py-2 rounded bg-surface border border-outline text-[13px] font-semibold text-on-surface focus:outline-none focus:border-cyan-accent"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] text-on-surface-variant">PRIORITY / RISK</span>
              <select
                value={investigation.priorityRisk}
                onChange={(e) =>
                  onUpdatePriorityRisk(investigation.id, e.target.value as CasePriorityRisk)
                }
                className={`px-3 py-2 rounded bg-surface border border-outline text-[13px] font-semibold focus:outline-none focus:border-cyan-accent ${riskLabelColor(
                  investigation.priorityRisk
                )}`}
              >
                {RISK_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="text-on-surface">
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] text-on-surface-variant">SERVICE</span>
              <div className="px-3 py-2 rounded bg-surface border border-outline text-[13px] text-on-surface truncate">
                {investigation.serviceLabel}
              </div>
            </div>
          </div>

          {/* Objective */}
          <section className="flex flex-col gap-2">
            <h3 className="font-title text-[15px] font-semibold text-on-surface">Objective</h3>
            <p className="font-body text-[14px] leading-[22px] text-on-surface-variant">
              {investigation.objective}
            </p>
          </section>

          {/* Checklist Findings / Tasks */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-title text-[15px] font-semibold text-on-surface">
                  Checklist Findings &amp; Tasks
                </h3>
                <p className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                  {verifiedCount} of {investigation.findings.length} verified / done
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowAddFinding((prev) => !prev);
                  setFindingError('');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline bg-surface text-[12px] font-semibold text-cyan-accent hover:border-cyan-accent/60 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Item</span>
              </button>
            </div>

            {showAddFinding && (
              <form
                onSubmit={handleFindingSubmit}
                className="p-4 rounded bg-surface border border-cyan-accent/40 flex flex-col gap-3"
                noValidate
              >
                {findingError && (
                  <p role="alert" className="text-[12px] text-error">
                    {findingError}
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={findingTitle}
                    onChange={(e) => setFindingTitle(e.target.value)}
                    placeholder="Finding or task title *"
                    aria-label="Finding or task title"
                    className="px-3 py-2 rounded bg-surface-container border border-outline text-[13px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-cyan-accent"
                  />
                  <input
                    type="text"
                    value={findingSource}
                    onChange={(e) => setFindingSource(e.target.value)}
                    placeholder="Source reference / URL (optional)"
                    aria-label="Source reference"
                    className="px-3 py-2 rounded bg-surface-container border border-outline text-[13px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-cyan-accent"
                  />
                </div>
                <textarea
                  rows={2}
                  value={findingSummary}
                  onChange={(e) => setFindingSummary(e.target.value)}
                  placeholder="Observation summary or verification details *"
                  aria-label="Observation summary"
                  className="px-3 py-2 rounded bg-surface-container border border-outline text-[13px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-cyan-accent"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddFinding(false)}
                    className="px-3 py-1.5 rounded text-[12px] font-semibold text-on-surface-variant hover:text-on-surface"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded bg-cyan-accent text-on-cyan-accent text-[12px] font-semibold hover:opacity-90"
                  >
                    Save Item
                  </button>
                </div>
              </form>
            )}

            {investigation.findings.length === 0 ? (
              <div className="p-4 rounded border border-outline bg-surface text-[13px] text-on-surface-variant">
                No checklist findings or tasks added yet. Use “Add Item” to log observations or
                verification steps.
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-outline border border-outline rounded-md bg-surface">
                {investigation.findings.map((finding) => (
                  <div key={finding.id} className="p-4 flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleFindingVerified(investigation.id, finding.id)}
                      aria-label={
                        finding.verified
                          ? `Mark ${finding.title} as unverified`
                          : `Mark ${finding.title} as verified`
                      }
                      className="mt-0.5 shrink-0 text-on-surface-variant hover:text-cyan-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded"
                    >
                      {finding.verified ? (
                        <CheckCircle2 className="w-[18px] h-[18px] text-success" />
                      ) : (
                        <Circle className="w-[18px] h-[18px]" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-title text-[14px] font-semibold text-on-surface">
                          {finding.title}
                        </p>
                        <span
                          className={`font-mono text-[11px] font-medium ${
                            finding.verified ? 'text-success' : 'text-on-surface-variant'
                          }`}
                        >
                          {finding.verified ? 'Verified / Done' : 'Pending'}
                        </span>
                      </div>
                      <p className="font-body text-[13px] leading-[19px] text-on-surface-variant mt-1">
                        {finding.summary}
                      </p>
                      <p className="font-mono text-[11px] text-on-surface-variant/80 mt-2">
                        {finding.sourceRef} · {finding.timestamp}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Analyst Notes */}
          <section className="flex flex-col gap-3">
            <h3 className="font-title text-[15px] font-semibold text-on-surface">Analyst Notes</h3>
            <form onSubmit={handleNoteSubmit} className="flex gap-2">
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Log a timestamped local note..."
                aria-label="Log a timestamped local note"
                className="flex-1 min-w-0 px-3.5 py-2 rounded bg-surface border border-outline text-[13px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-cyan-accent"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-electric-blue text-on-electric-blue text-[13px] font-semibold hover:opacity-90 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </form>

            {investigation.notes.length === 0 ? (
              <p className="text-[13px] text-on-surface-variant">
                No analyst notes recorded yet.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {investigation.notes.map((note) => (
                  <li
                    key={note.id}
                    className="p-3 rounded bg-surface border border-outline text-[13px]"
                  >
                    <p className="text-on-surface">{note.text}</p>
                    <p className="font-mono text-[11px] text-on-surface-variant mt-1">
                      {note.timestamp}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Sticky Drawer Footer */}
        <div className="sticky bottom-0 bg-surface-container/95 backdrop-blur-md border-t border-outline px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* Archive with confirmation */}
            {investigation.status !== 'Archived' && (
              confirmArchive ? (
                <div className="flex items-center gap-2">
                  <span className="text-[12px] text-warning font-semibold">Archive?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateStatus(investigation.id, 'Archived');
                      setConfirmArchive(false);
                    }}
                    className="px-2.5 py-1.5 rounded bg-warning text-on-warning text-[12px] font-semibold hover:opacity-90"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmArchive(false)}
                    className="px-2 py-1.5 rounded text-[12px] text-on-surface-variant hover:text-on-surface"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDelete(false);
                    setConfirmArchive(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded text-[13px] font-semibold text-on-surface-variant hover:text-warning transition-colors"
                >
                  <Archive className="w-4 h-4" aria-hidden="true" />
                  <span>Archive</span>
                </button>
              )
            )}

            {/* Delete with confirmation */}
            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-[12px] text-error font-semibold">Delete?</span>
                <button
                  type="button"
                  onClick={() => onDeleteCase(investigation.id)}
                  className="px-2.5 py-1.5 rounded bg-error text-on-error text-[12px] font-semibold hover:opacity-90"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-2 py-1.5 rounded text-[12px] text-on-surface-variant hover:text-on-surface"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setConfirmArchive(false);
                  setConfirmDelete(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded text-[13px] font-semibold text-on-surface-variant hover:text-error transition-colors"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>Delete</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => onExportCase(investigation)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-cyan-accent text-on-cyan-accent text-[13px] font-semibold hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export JSON</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
