import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Plus,
  Printer,
  Send,
  Trash2,
} from 'lucide-react';
import type {
  CasePriority,
  CaseRisk,
  CaseStatus,
  EvidenceItem,
  EvidenceReliability,
  EvidenceSourceType,
  InvestigationCase,
} from '../types';
import {
  CASE_PRIORITIES,
  CASE_RISKS,
  CASE_STATUSES,
  EVIDENCE_RELIABILITIES,
  EVIDENCE_SOURCE_TYPES,
  formatReadableTimestamp,
  formatShortDate,
  getDeadlineInfo,
  todayDateString,
  validateHttpUrl,
} from '../utils/workspaceStorage';

interface CaseDetailWorkspaceProps {
  investigation: InvestigationCase;
  onBackToCases: () => void;
  onEditCase: (investigation: InvestigationCase) => void;
  onDuplicateCase: (investigation: InvestigationCase) => void;
  onDeleteCase: (caseId: string) => void;
  onChangeStatus: (caseId: string, status: CaseStatus) => void;
  onChangeRisk: (caseId: string, risk: CaseRisk) => void;
  onChangePriority: (caseId: string, priority: CasePriority) => void;
  onAddChecklistItem: (caseId: string, text: string) => void;
  onToggleChecklistItem: (caseId: string, itemId: string) => void;
  onDeleteChecklistItem: (caseId: string, itemId: string) => void;
  onAddNote: (caseId: string, text: string) => void;
  onDeleteNote: (caseId: string, noteId: string) => void;
  onAddEvidence: (
    caseId: string,
    evidence: Omit<EvidenceItem, 'id' | 'createdAt' | 'updatedAt'>
  ) => void;
  onUpdateEvidence: (
    caseId: string,
    evidenceId: string,
    evidence: Omit<EvidenceItem, 'id' | 'createdAt' | 'updatedAt'>
  ) => void;
  onDeleteEvidence: (caseId: string, evidenceId: string) => void;
  onExportCaseJson: (investigation: InvestigationCase) => void;
  onPrintCaseReport: (investigation: InvestigationCase) => void;
}

type DetailTab = 'checklist' | 'evidence' | 'notes' | 'timeline';

function riskColorClass(risk: CaseRisk): string {
  switch (risk) {
    case 'Critical':
      return 'text-error';
    case 'High':
      return 'text-warning';
    case 'Medium':
      return 'text-cyan-accent';
    case 'Low':
      return 'text-success';
  }
}

function deadlineColorClass(state: ReturnType<typeof getDeadlineInfo>['state']): string {
  switch (state) {
    case 'overdue':
      return 'text-error border-error/40 bg-error-container/30';
    case 'due-soon':
      return 'text-warning border-warning/40 bg-warning-container/30';
    case 'completed':
      return 'text-success border-success/40 bg-success-container/25';
    case 'upcoming':
      return 'text-cyan-accent border-cyan-accent/35 bg-cyan-container/25';
    case 'none':
      return 'text-on-surface-variant border-outline bg-surface';
  }
}

export function CaseDetailWorkspace({
  investigation,
  onBackToCases,
  onEditCase,
  onDuplicateCase,
  onDeleteCase,
  onChangeStatus,
  onChangeRisk,
  onChangePriority,
  onAddChecklistItem,
  onToggleChecklistItem,
  onDeleteChecklistItem,
  onAddNote,
  onDeleteNote,
  onAddEvidence,
  onUpdateEvidence,
  onDeleteEvidence,
  onExportCaseJson,
  onPrintCaseReport,
}: CaseDetailWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('checklist');
  const [confirmDeleteCase, setConfirmDeleteCase] = useState(false);

  // Checklist state
  const [taskInput, setTaskInput] = useState('');

  // Note state
  const [noteInput, setNoteInput] = useState('');

  // Evidence form state
  const [evidenceFormOpen, setEvidenceFormOpen] = useState(false);
  const [editingEvidenceId, setEditingEvidenceId] = useState<string | null>(null);
  const [evTitle, setEvTitle] = useState('');
  const [evUrl, setEvUrl] = useState('');
  const [evType, setEvType] = useState<EvidenceSourceType>('Public Registry');
  const [evDate, setEvDate] = useState(todayDateString());
  const [evHash, setEvHash] = useState('');
  const [evReliability, setEvReliability] = useState<EvidenceReliability>('Corroborated');
  const [evNotes, setEvNotes] = useState('');
  const [evError, setEvError] = useState('');

  const deadline = getDeadlineInfo(investigation.dueDate, investigation.status);
  const totalTasks = investigation.checklist.length;
  const completedTasks = investigation.checklist.filter((c) => c.completed).length;
  const checklistPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const handleTaskSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    onAddChecklistItem(investigation.id, taskInput.trim());
    setTaskInput('');
  };

  const handleNoteSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    onAddNote(investigation.id, noteInput.trim());
    setNoteInput('');
  };

  const openNewEvidenceForm = () => {
    setEditingEvidenceId(null);
    setEvTitle('');
    setEvUrl('');
    setEvType('Public Registry');
    setEvDate(todayDateString());
    setEvHash('');
    setEvReliability('Corroborated');
    setEvNotes('');
    setEvError('');
    setEvidenceFormOpen(true);
  };

  const openEditEvidenceForm = (item: EvidenceItem) => {
    setEditingEvidenceId(item.id);
    setEvTitle(item.title);
    setEvUrl(item.sourceUrl);
    setEvType(item.sourceType);
    setEvDate(item.dateObserved);
    setEvHash(item.hash);
    setEvReliability(item.reliability);
    setEvNotes(item.notes);
    setEvError('');
    setEvidenceFormOpen(true);
  };

  const handleEvidenceSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) {
      setEvError('Please enter a title for this evidence or source entry.');
      return;
    }
    const urlCheck = validateHttpUrl(evUrl);
    if (!urlCheck.valid) {
      setEvError('Please enter a valid http:// or https:// URL, or leave the URL field blank.');
      return;
    }

    const payload = {
      title: evTitle.trim(),
      sourceUrl: urlCheck.normalized,
      sourceType: evType,
      dateObserved: evDate || todayDateString(),
      hash: evHash.trim(),
      reliability: evReliability,
      notes: evNotes.trim(),
    };

    if (editingEvidenceId) {
      onUpdateEvidence(investigation.id, editingEvidenceId, payload);
    } else {
      onAddEvidence(investigation.id, payload);
    }

    setEvidenceFormOpen(false);
    setEditingEvidenceId(null);
    setEvError('');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline pb-4">
        <button
          type="button"
          onClick={onBackToCases}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-on-surface-variant hover:text-cyan-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Cases</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onEditCase(investigation)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-outline bg-surface text-[12px] font-semibold text-on-surface hover:border-cyan-accent/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
          >
            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => onDuplicateCase(investigation)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-outline bg-surface text-[12px] font-semibold text-on-surface hover:border-cyan-accent/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
          >
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Duplicate</span>
          </button>

          <button
            type="button"
            onClick={() => onPrintCaseReport(investigation)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-outline bg-surface text-[12px] font-semibold text-on-surface hover:border-cyan-accent/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Print / PDF</span>
          </button>

          <button
            type="button"
            onClick={() => onExportCaseJson(investigation)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-cyan-accent text-on-cyan-accent text-[12px] font-semibold hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Export JSON</span>
          </button>

          {confirmDeleteCase ? (
            <div className="inline-flex items-center gap-1.5 pl-2">
              <button
                type="button"
                onClick={() => onDeleteCase(investigation.id)}
                className="px-3 py-2 rounded bg-error text-on-error text-[12px] font-semibold hover:opacity-90"
              >
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteCase(false)}
                className="px-2.5 py-2 rounded border border-outline text-[12px] text-on-surface-variant hover:text-on-surface"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDeleteCase(true)}
              aria-label="Delete case"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-outline bg-surface text-[12px] font-semibold text-on-surface-variant hover:text-error hover:border-error/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      {/* Case Header & Quick Status Controls */}
      <div className="p-6 rounded-md bg-surface-container border border-outline flex flex-col gap-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] text-on-surface-variant">
              <span className="text-cyan-accent font-medium">{investigation.id}</span>
              <span aria-hidden="true">·</span>
              <span>{investigation.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{investigation.region}</span>
              {investigation.clientRef && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Ref: {investigation.clientRef}</span>
                </>
              )}
            </div>
            <h2 className="font-headline text-[24px] lg:text-[28px] font-bold text-on-surface">
              {investigation.title}
            </h2>
            <p className="font-body text-[14px] leading-[22px] text-on-surface-variant max-w-3xl mt-1">
              {investigation.summary}
            </p>
            {investigation.tags.length > 0 && (
              <p className="font-mono text-[12px] text-on-surface-variant mt-1">
                Tags: {investigation.tags.join(' · ')}
              </p>
            )}
          </div>

          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded border text-[12px] font-mono font-semibold shrink-0 self-start ${deadlineColorClass(
              deadline.state
            )}`}
            title="Computed from local browser date; no automated push or email reminders."
          >
            <CalendarClock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{deadline.label}</span>
          </div>
        </div>

        {/* Inline Selectors + Metadata */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-4 border-t border-outline">
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] text-on-surface-variant">STATUS</span>
            <select
              value={investigation.status}
              onChange={(e) => onChangeStatus(investigation.id, e.target.value as CaseStatus)}
              className="px-3 py-2 rounded bg-surface border border-outline text-[13px] font-semibold text-on-surface focus:outline-none focus:border-cyan-accent"
            >
              {CASE_STATUSES.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] text-on-surface-variant">RISK</span>
            <select
              value={investigation.risk}
              onChange={(e) => onChangeRisk(investigation.id, e.target.value as CaseRisk)}
              className={`px-3 py-2 rounded bg-surface border border-outline text-[13px] font-semibold focus:outline-none focus:border-cyan-accent ${riskColorClass(
                investigation.risk
              )}`}
            >
              {CASE_RISKS.map((opt) => (
                <option key={opt} value={opt} className="text-on-surface">
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] text-on-surface-variant">PRIORITY</span>
            <select
              value={investigation.priority}
              onChange={(e) => onChangePriority(investigation.id, e.target.value as CasePriority)}
              className="px-3 py-2 rounded bg-surface border border-outline text-[13px] font-semibold text-on-surface focus:outline-none focus:border-cyan-accent"
            >
              {CASE_PRIORITIES.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] text-on-surface-variant">CREATED</span>
            <div className="px-3 py-2 rounded bg-surface border border-outline font-mono text-[12px] text-on-surface tabular-nums">
              {formatShortDate(investigation.createdAt)}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] text-on-surface-variant">UPDATED</span>
            <div className="px-3 py-2 rounded bg-surface border border-outline font-mono text-[12px] text-on-surface tabular-nums">
              {formatShortDate(investigation.updatedAt)}
            </div>
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="Case workspace sections"
        className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-surface-container border border-outline self-start"
      >
        {(
          [
            { id: 'checklist', label: `Checklist (${completedTasks}/${totalTasks})` },
            { id: 'evidence', label: `Evidence Log (${investigation.evidence.length})` },
            { id: 'notes', label: `Notes (${investigation.notes.length})` },
            { id: 'timeline', label: `Activity (${investigation.activity.length})` },
          ] as Array<{ id: DetailTab; label: string }>
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded text-[13px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent ${
                active
                  ? 'bg-cyan-accent text-on-cyan-accent'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Checklist */}
      {activeTab === 'checklist' && (
        <section
          aria-label="Case checklist"
          className="p-6 rounded-md bg-surface-container border border-outline flex flex-col gap-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-title text-[16px] font-semibold text-on-surface">
                Investigation Checklist &amp; Tasks
              </h3>
              <p className="font-mono text-[12px] text-on-surface-variant tabular-nums mt-0.5">
                {completedTasks} of {totalTasks} completed ({checklistPct}%)
              </p>
            </div>
            <div className="w-full sm:w-56 h-2 rounded-full bg-surface border border-outline overflow-hidden">
              <div
                className="h-full bg-cyan-accent transition-all duration-200"
                style={{ width: `${checklistPct}%` }}
              />
            </div>
          </div>

          <form onSubmit={handleTaskSubmit} className="flex gap-2">
            <input
              type="text"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              placeholder="Add a research task or verification step..."
              aria-label="Add checklist task"
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded bg-surface border border-outline text-[13px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-cyan-accent"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-cyan-accent text-on-cyan-accent text-[13px] font-semibold hover:opacity-90 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Task</span>
            </button>
          </form>

          {investigation.checklist.length === 0 ? (
            <p className="text-[13px] text-on-surface-variant py-2">
              No checklist tasks yet. Add tasks above to track verification progress.
            </p>
          ) : (
            <ul className="divide-y divide-outline border border-outline rounded-md bg-surface">
              {investigation.checklist.map((item) => (
                <li key={item.id} className="px-4 py-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleChecklistItem(investigation.id, item.id)}
                    className="flex items-center gap-3 text-left min-w-0 flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded"
                  >
                    {item.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-success shrink-0" aria-hidden="true" />
                    ) : (
                      <Circle className="w-5 h-5 text-on-surface-variant shrink-0" aria-hidden="true" />
                    )}
                    <span
                      className={`text-[14px] ${
                        item.completed
                          ? 'line-through text-on-surface-variant'
                          : 'text-on-surface'
                      }`}
                    >
                      {item.text}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteChecklistItem(investigation.id, item.id)}
                    aria-label={`Delete task ${item.text}`}
                    className="p-1.5 rounded text-on-surface-variant hover:text-error transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Tab 2: Evidence / Source Log */}
      {activeTab === 'evidence' && (
        <section
          aria-label="Evidence and source log"
          className="p-6 rounded-md bg-surface-container border border-outline flex flex-col gap-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-title text-[16px] font-semibold text-on-surface">
                Evidence &amp; Public-Source Log
              </h3>
              <p className="font-body text-[13px] text-on-surface-variant mt-0.5">
                Document observed public URLs, capture dates, file hashes, and source reliability.
              </p>
            </div>
            <button
              type="button"
              onClick={openNewEvidenceForm}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-cyan-accent text-on-cyan-accent text-[13px] font-semibold hover:opacity-90 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Evidence</span>
            </button>
          </div>

          {evidenceFormOpen && (
            <form
              onSubmit={handleEvidenceSubmit}
              className="p-5 rounded-md bg-surface border border-cyan-accent/40 flex flex-col gap-4"
              noValidate
            >
              <h4 className="font-title text-[14px] font-semibold text-on-surface">
                {editingEvidenceId ? 'Edit Evidence Entry' : 'New Evidence Entry'}
              </h4>
              {evError && (
                <p role="alert" className="text-[12px] text-error">
                  {evError}
                </p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-on-surface">Title *</span>
                  <input
                    type="text"
                    value={evTitle}
                    onChange={(e) => setEvTitle(e.target.value)}
                    placeholder="e.g., WHOIS registration snapshot"
                    className="px-3 py-2 rounded bg-surface-container border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-on-surface">
                    Source URL (http/https, optional)
                  </span>
                  <input
                    type="url"
                    value={evUrl}
                    onChange={(e) => setEvUrl(e.target.value)}
                    placeholder="https://example.org/record"
                    className="px-3 py-2 rounded bg-surface-container border border-outline font-mono text-[12px] text-on-surface focus:outline-none focus:border-cyan-accent"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-on-surface">Source Type</span>
                  <select
                    value={evType}
                    onChange={(e) => setEvType(e.target.value as EvidenceSourceType)}
                    className="px-3 py-2 rounded bg-surface-container border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
                  >
                    {EVIDENCE_SOURCE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-on-surface">Date Observed</span>
                  <input
                    type="date"
                    value={evDate}
                    onChange={(e) => setEvDate(e.target.value)}
                    className="px-3 py-2 rounded bg-surface-container border border-outline font-mono text-[12px] text-on-surface focus:outline-none focus:border-cyan-accent"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-on-surface">Reliability</span>
                  <select
                    value={evReliability}
                    onChange={(e) => setEvReliability(e.target.value as EvidenceReliability)}
                    className="px-3 py-2 rounded bg-surface-container border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
                  >
                    {EVIDENCE_RELIABILITIES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-on-surface">
                  SHA-256 / Artifact Hash (optional)
                </span>
                <input
                  type="text"
                  value={evHash}
                  onChange={(e) => setEvHash(e.target.value)}
                  placeholder="Optional cryptographic hash of captured snapshot or file"
                  className="px-3 py-2 rounded bg-surface-container border border-outline font-mono text-[12px] text-on-surface focus:outline-none focus:border-cyan-accent"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-on-surface">
                  Reliability / Observation Notes
                </span>
                <textarea
                  rows={2}
                  value={evNotes}
                  onChange={(e) => setEvNotes(e.target.value)}
                  placeholder="Context, corroboration notes, or observable limitations..."
                  className="px-3 py-2 rounded bg-surface-container border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
                />
              </label>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEvidenceFormOpen(false);
                    setEditingEvidenceId(null);
                  }}
                  className="px-3.5 py-2 rounded border border-outline text-[12px] font-semibold text-on-surface-variant hover:text-on-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-cyan-accent text-on-cyan-accent text-[12px] font-semibold hover:opacity-90"
                >
                  {editingEvidenceId ? 'Update Evidence' : 'Save Evidence'}
                </button>
              </div>
            </form>
          )}

          {investigation.evidence.length === 0 ? (
            <p className="text-[13px] text-on-surface-variant py-2">
              No evidence entries recorded for this case yet.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {investigation.evidence.map((item) => (
                <article
                  key={item.id}
                  className="p-4 rounded-md bg-surface border border-outline flex flex-col gap-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="font-title text-[15px] font-semibold text-on-surface">
                        {item.title}
                      </h4>
                      <p className="font-mono text-[12px] text-on-surface-variant mt-0.5">
                        {item.sourceType} · {item.reliability} · Observed {item.dateObserved}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditEvidenceForm(item)}
                        aria-label={`Edit evidence ${item.title}`}
                        className="p-1.5 rounded border border-outline text-on-surface-variant hover:text-cyan-accent hover:border-cyan-accent/50 transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEvidence(investigation.id, item.id)}
                        aria-label={`Delete evidence ${item.title}`}
                        className="p-1.5 rounded border border-outline text-on-surface-variant hover:text-error hover:border-error/50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {item.sourceUrl && (
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-[12px] text-cyan-accent hover:underline break-all self-start"
                    >
                      <span>{item.sourceUrl}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  )}

                  {item.hash && (
                    <p className="font-mono text-[11px] text-on-surface-variant break-all">
                      Hash: {item.hash}
                    </p>
                  )}

                  {item.notes && (
                    <p className="font-body text-[13px] leading-[20px] text-on-surface-variant">
                      {item.notes}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab 3: Notes */}
      {activeTab === 'notes' && (
        <section
          aria-label="Case notes"
          className="p-6 rounded-md bg-surface-container border border-outline flex flex-col gap-5"
        >
          <h3 className="font-title text-[16px] font-semibold text-on-surface">
            Timestamped Analyst Notes
          </h3>

          <form onSubmit={handleNoteSubmit} className="flex gap-2">
            <input
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Write a timestamped observation or research note..."
              aria-label="Write a timestamped note"
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded bg-surface border border-outline text-[13px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-cyan-accent"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-electric-blue text-on-electric-blue text-[13px] font-semibold hover:opacity-90 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Note</span>
            </button>
          </form>

          {investigation.notes.length === 0 ? (
            <p className="text-[13px] text-on-surface-variant py-2">No analyst notes yet.</p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {investigation.notes.map((note) => (
                <li
                  key={note.id}
                  className="p-4 rounded bg-surface border border-outline flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] text-on-surface whitespace-pre-wrap">{note.text}</p>
                    <p className="font-mono text-[11px] text-on-surface-variant mt-1.5">
                      {formatReadableTimestamp(note.timestamp)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(investigation.id, note.id)}
                    aria-label="Delete note"
                    className="p-1.5 rounded text-on-surface-variant hover:text-error transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Tab 4: Case Timeline / Activity */}
      {activeTab === 'timeline' && (
        <section
          aria-label="Case activity timeline"
          className="p-6 rounded-md bg-surface-container border border-outline flex flex-col gap-4"
        >
          <h3 className="font-title text-[16px] font-semibold text-on-surface">
            Automatic Case Activity Log
          </h3>
          {investigation.activity.length === 0 ? (
            <p className="text-[13px] text-on-surface-variant">No activity recorded yet.</p>
          ) : (
            <ol className="divide-y divide-outline border border-outline rounded-md bg-surface">
              {investigation.activity.map((event) => (
                <li
                  key={event.id}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[11px] text-cyan-accent uppercase">
                      {event.category}
                    </span>
                    <span className="text-[13px] text-on-surface">{event.message}</span>
                  </div>
                  <span className="font-mono text-[11px] text-on-surface-variant tabular-nums shrink-0">
                    {formatReadableTimestamp(event.timestamp)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}
    </div>
  );
}
