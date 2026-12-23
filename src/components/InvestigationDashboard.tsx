import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Copy,
  Database,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  FolderKanban,
  Info,
  LayoutDashboard,
  Link2,
  Menu,
  Plus,
  Printer,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { SERVICES } from '../data/osintData';
import type {
  ActivityCategory,
  CasePriority,
  CaseRisk,
  CaseSortOption,
  CaseStatus,
  DashboardSection,
  EvidenceItem,
  InvestigationCase,
} from '../types';
import {
  CASE_PRIORITIES,
  CASE_RISKS,
  CASE_STATUSES,
  EVIDENCE_SOURCE_TYPES,
  formatReadableTimestamp,
  formatShortDate,
  getDeadlineInfo,
  parseImportedWorkspaceJson,
} from '../utils/workspaceStorage';
import { CaseDetailWorkspace } from './CaseDetailWorkspace';

interface InvestigationDashboardProps {
  cases: InvestigationCase[];
  storageWarning: string | null;
  onDismissStorageWarning: () => void;
  onBackHome: () => void;
  onOpenNewCase: () => void;
  onOpenEditCase: (investigation: InvestigationCase) => void;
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
  onExportAllJson: () => void;
  onImportCases: (imported: InvestigationCase[], mode: 'replace' | 'merge') => void;
  onClearAllLocalData: () => void;
  onPrintReport: (mode: 'overview' | 'case', selectedCase?: InvestigationCase) => void;
}

const SIDEBAR_ITEMS: Array<{
  id: DashboardSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'cases', label: 'Cases', icon: FolderKanban },
  { id: 'evidence', label: 'Evidence', icon: Link2 },
  { id: 'timeline', label: 'Timeline', icon: Activity },
  { id: 'deadlines', label: 'Deadlines', icon: CalendarClock },
  { id: 'reports', label: 'Reports / Data', icon: FileText },
];

const RISK_ORDER: Record<CaseRisk, number> = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

const PRIORITY_ORDER: Record<CasePriority, number> = {
  Urgent: 4,
  High: 3,
  Normal: 2,
  Low: 1,
};

function statusTextClass(status: CaseStatus): string {
  switch (status) {
    case 'New':
      return 'text-on-surface';
    case 'Active':
      return 'text-cyan-accent';
    case 'Waiting':
      return 'text-warning';
    case 'Review':
      return 'text-electric-blue';
    case 'Completed':
      return 'text-success';
    case 'Archived':
      return 'text-on-surface-variant';
  }
}

function riskTextClass(risk: CaseRisk): string {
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

export function InvestigationDashboard({
  cases,
  storageWarning,
  onDismissStorageWarning,
  onBackHome,
  onOpenNewCase,
  onOpenEditCase,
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
  onExportAllJson,
  onImportCases,
  onClearAllLocalData,
  onPrintReport,
}: InvestigationDashboardProps) {
  const [section, setSection] = useState<DashboardSection>('overview');
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false);
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);

  // Cases filters & sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [riskFilter, setRiskFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<CaseSortOption>('newest');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Evidence view filters
  const [evidenceSearch, setEvidenceSearch] = useState('');
  const [evidenceTypeFilter, setEvidenceTypeFilter] = useState<string>('All');

  // Timeline view filters
  const [timelineCategoryFilter, setTimelineCategoryFilter] = useState<'All' | ActivityCategory>('All');

  // Reports / Data import & reset state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImportCases, setPendingImportCases] = useState<InvestigationCase[] | null>(null);
  const [pendingImportFileName, setPendingImportFileName] = useState<string>('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const selectedCase = useMemo(
    () => cases.find((c) => c.id === activeCaseId) ?? null,
    [cases, activeCaseId]
  );

  // Overview stats derived strictly from user's real local records
  const overviewStats = useMemo(() => {
    const total = cases.length;
    const openActive = cases.filter(
      (c) => c.status !== 'Completed' && c.status !== 'Archived'
    ).length;
    const highRisk = cases.filter(
      (c) => c.risk === 'High' || c.risk === 'Critical'
    ).length;
    const overdueOrDueSoon = cases.filter((c) => {
      const info = getDeadlineInfo(c.dueDate, c.status);
      return info.state === 'overdue' || info.state === 'due-soon';
    }).length;
    const completed = cases.filter((c) => c.status === 'Completed').length;
    const evidenceCount = cases.reduce((sum, c) => sum + c.evidence.length, 0);

    return {
      total,
      openActive,
      highRisk,
      overdueOrDueSoon,
      completed,
      evidenceCount,
    };
  }, [cases]);

  // Filtered & sorted cases
  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = cases.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (riskFilter !== 'All' && c.risk !== riskFilter) return false;
      if (priorityFilter !== 'All' && c.priority !== priorityFilter) return false;
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (!q) return true;
      const tagsMatch = c.tags.some((t) => t.toLowerCase().includes(q));
      return (
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.clientRef.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        tagsMatch
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return b.createdAt.localeCompare(a.createdAt);
        case 'oldest':
          return a.createdAt.localeCompare(b.createdAt);
        case 'dueDate': {
          if (!a.dueDate && !b.dueDate) return b.updatedAt.localeCompare(a.updatedAt);
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return a.dueDate.localeCompare(b.dueDate);
        }
        case 'priority':
          return PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority];
        case 'risk':
          return RISK_ORDER[b.risk] - RISK_ORDER[a.risk];
        case 'title':
          return a.title.localeCompare(b.title);
      }
    });
  }, [cases, searchQuery, statusFilter, riskFilter, priorityFilter, categoryFilter, sortBy]);

  // Aggregated evidence entries
  const aggregatedEvidence = useMemo(() => {
    const q = evidenceSearch.trim().toLowerCase();
    const items: Array<{ evidence: InvestigationCase['evidence'][number]; parentCase: InvestigationCase }> = [];
    for (const c of cases) {
      for (const ev of c.evidence) {
        if (evidenceTypeFilter !== 'All' && ev.sourceType !== evidenceTypeFilter) continue;
        if (
          q &&
          !ev.title.toLowerCase().includes(q) &&
          !ev.sourceUrl.toLowerCase().includes(q) &&
          !ev.notes.toLowerCase().includes(q) &&
          !c.title.toLowerCase().includes(q)
        ) {
          continue;
        }
        items.push({ evidence: ev, parentCase: c });
      }
    }
    return items.sort((a, b) => b.evidence.dateObserved.localeCompare(a.evidence.dateObserved));
  }, [cases, evidenceSearch, evidenceTypeFilter]);

  // Aggregated timeline activity
  const aggregatedTimeline = useMemo(() => {
    const events: Array<{
      event: InvestigationCase['activity'][number];
      parentCase: InvestigationCase;
    }> = [];
    for (const c of cases) {
      for (const ev of c.activity) {
        if (timelineCategoryFilter !== 'All' && ev.category !== timelineCategoryFilter) continue;
        events.push({ event: ev, parentCase: c });
      }
    }
    return events.sort((a, b) => b.event.timestamp.localeCompare(a.event.timestamp));
  }, [cases, timelineCategoryFilter]);

  // Deadlines sorted by due date
  const deadlineCases = useMemo(() => {
    return cases
      .filter((c) => Boolean(c.dueDate))
      .map((c) => ({
        investigation: c,
        deadline: getDeadlineInfo(c.dueDate, c.status),
      }))
      .sort((a, b) => a.investigation.dueDate.localeCompare(b.investigation.dueDate));
  }, [cases]);

  const handleSelectSidebarSection = (next: DashboardSection) => {
    setSection(next);
    setActiveCaseId(null);
    setSidebarOpenMobile(false);
  };

  const handleOpenCaseDetail = (caseId: string) => {
    setActiveCaseId(caseId);
    setSection('cases');
  };

  const clearCaseFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setRiskFilter('All');
    setPriorityFilter('All');
    setCategoryFilter('All');
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    setPendingImportCases(null);
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseImportedWorkspaceJson(text);
      if (result.error || !result.cases) {
        setImportError(result.error ?? 'Unable to parse selected file.');
      } else {
        setPendingImportCases(result.cases);
        setPendingImportFileName(file.name);
      }
    } catch {
      setImportError('Failed to read the selected file.');
    } finally {
      e.target.value = '';
    }
  };

  const confirmImport = (mode: 'replace' | 'merge') => {
    if (!pendingImportCases) return;
    onImportCases(pendingImportCases, mode);
    setPendingImportCases(null);
    setPendingImportFileName('');
    setImportError(null);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'All' ||
    riskFilter !== 'All' ||
    priorityFilter !== 'All' ||
    categoryFilter !== 'All';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 lg:py-8 no-print">
      {/* Top Workspace Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-outline pb-5 mb-6">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-on-surface-variant hover:text-cyan-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Website Home</span>
            </button>
            <span className="text-outline" aria-hidden="true">·</span>
            <span className="font-mono text-[11px] text-cyan-accent">
              Local-only workspace: data stays in this browser via localStorage
            </span>
          </div>
          <h1 className="font-headline text-[24px] sm:text-[28px] lg:text-[32px] leading-[1.2] tracking-[-0.5px] font-bold text-on-surface">
            ABHIJIT INVESTIGATION DASHBOARD
          </h1>
        </div>

        <div className="flex items-center gap-3 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setSidebarOpenMobile((prev) => !prev)}
            aria-expanded={sidebarOpenMobile}
            aria-label={sidebarOpenMobile ? 'Hide workspace sidebar' : 'Show workspace sidebar'}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2.5 rounded border border-outline bg-surface-container text-[13px] font-semibold text-on-surface hover:border-cyan-accent/50"
          >
            {sidebarOpenMobile ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span>Workspace Menu</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewCase}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-cyan-accent text-on-cyan-accent font-label text-[13px] sm:text-[14px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>New Case</span>
          </button>
        </div>
      </div>

      {/* Corrupted Storage Warning if any */}
      {storageWarning && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-md bg-warning-container/35 border border-warning/50 flex items-center justify-between gap-4 text-[13px] text-on-warning-container"
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-warning shrink-0" aria-hidden="true" />
            <span>{storageWarning}</span>
          </div>
          <button
            type="button"
            onClick={onDismissStorageWarning}
            className="text-[12px] font-semibold underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Responsive Layout: Sidebar + Workspace Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Navigation */}
        <aside
          aria-label="Investigation workspace navigation"
          className={`lg:col-span-3 rounded-md bg-surface-container border border-outline p-3 flex-col gap-1 ${
            sidebarOpenMobile ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id && !(item.id === 'cases' && activeCaseId && false);
            const isCurrent = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSidebarSection(item.id)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded text-left text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent ${
                  active && isCurrent
                    ? 'bg-cyan-accent text-on-cyan-accent'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'cases' && (
                  <span className="font-mono text-[11px] tabular-nums opacity-80">
                    {cases.length}
                  </span>
                )}
                {item.id === 'evidence' && (
                  <span className="font-mono text-[11px] tabular-nums opacity-80">
                    {overviewStats.evidenceCount}
                  </span>
                )}
                {item.id === 'deadlines' && overviewStats.overdueOrDueSoon > 0 && (
                  <span className="font-mono text-[11px] tabular-nums text-warning">
                    {overviewStats.overdueOrDueSoon}
                  </span>
                )}
              </button>
            );
          })}

          <div className="mt-3 pt-3 border-t border-outline px-2.5 pb-1 flex items-start gap-2 text-[12px] text-on-surface-variant">
            <Info className="w-3.5 h-3.5 text-cyan-accent shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Local-only browser storage. No server, accounts, or remote sync.
            </span>
          </div>
        </aside>

        {/* Main Workspace Content */}
        <section className="lg:col-span-9 min-w-0 flex flex-col gap-6">
          {/* PER-CASE DETAIL WORKSPACE */}
          {section === 'cases' && selectedCase ? (
            <CaseDetailWorkspace
              investigation={selectedCase}
              onBackToCases={() => setActiveCaseId(null)}
              onEditCase={onOpenEditCase}
              onDuplicateCase={(c) => {
                onDuplicateCase(c);
              }}
              onDeleteCase={(id) => {
                onDeleteCase(id);
                setActiveCaseId(null);
              }}
              onChangeStatus={onChangeStatus}
              onChangeRisk={onChangeRisk}
              onChangePriority={onChangePriority}
              onAddChecklistItem={onAddChecklistItem}
              onToggleChecklistItem={onToggleChecklistItem}
              onDeleteChecklistItem={onDeleteChecklistItem}
              onAddNote={onAddNote}
              onDeleteNote={onDeleteNote}
              onAddEvidence={onAddEvidence}
              onUpdateEvidence={onUpdateEvidence}
              onDeleteEvidence={onDeleteEvidence}
              onExportCaseJson={onExportCaseJson}
              onPrintCaseReport={(c) => onPrintReport('case', c)}
            />
          ) : null}

          {/* 1. OVERVIEW */}
          {section === 'overview' && (
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="font-headline text-[20px] font-bold text-on-surface">
                  Workspace Overview
                </h2>
                <p className="font-body text-[13px] text-on-surface-variant mt-0.5">
                  All counts below are computed strictly from your local browser records.
                </p>
              </div>

              {/* 6 Real Computed Metric Cards */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-md bg-surface-container border border-outline flex flex-col gap-1">
                  <span className="font-mono text-[11px] text-on-surface-variant">TOTAL CASES</span>
                  <span className="font-headline text-[28px] font-bold text-on-surface tabular-nums">
                    {overviewStats.total}
                  </span>
                </div>
                <div className="p-4 rounded-md bg-surface-container border border-outline flex flex-col gap-1">
                  <span className="font-mono text-[11px] text-on-surface-variant">OPEN / ACTIVE</span>
                  <span className="font-headline text-[28px] font-bold text-cyan-accent tabular-nums">
                    {overviewStats.openActive}
                  </span>
                </div>
                <div className="p-4 rounded-md bg-surface-container border border-outline flex flex-col gap-1">
                  <span className="font-mono text-[11px] text-on-surface-variant">
                    HIGH / CRITICAL RISK
                  </span>
                  <span className="font-headline text-[28px] font-bold text-warning tabular-nums">
                    {overviewStats.highRisk}
                  </span>
                </div>
                <div className="p-4 rounded-md bg-surface-container border border-outline flex flex-col gap-1">
                  <span className="font-mono text-[11px] text-on-surface-variant">
                    OVERDUE / DUE SOON
                  </span>
                  <span className="font-headline text-[28px] font-bold text-error tabular-nums">
                    {overviewStats.overdueOrDueSoon}
                  </span>
                </div>
                <div className="p-4 rounded-md bg-surface-container border border-outline flex flex-col gap-1">
                  <span className="font-mono text-[11px] text-on-surface-variant">COMPLETED</span>
                  <span className="font-headline text-[28px] font-bold text-success tabular-nums">
                    {overviewStats.completed}
                  </span>
                </div>
                <div className="p-4 rounded-md bg-surface-container border border-outline flex flex-col gap-1">
                  <span className="font-mono text-[11px] text-on-surface-variant">
                    EVIDENCE ENTRIES
                  </span>
                  <span className="font-headline text-[28px] font-bold text-on-surface tabular-nums">
                    {overviewStats.evidenceCount}
                  </span>
                </div>
              </div>

              {cases.length === 0 ? (
                <div className="p-10 rounded-md bg-surface-container border border-outline text-center flex flex-col items-center gap-4">
                  <h3 className="font-title text-[19px] font-semibold text-on-surface">
                    No local cases yet
                  </h3>
                  <p className="font-body text-[14px] leading-[22px] text-on-surface-variant max-w-lg">
                    This workspace starts empty with no seeded or sample data. Create your first case
                    to organize research checklists, public-source evidence logs, notes, and local
                    deadlines in this browser.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenNewCase}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-cyan-accent text-on-cyan-accent text-[14px] font-semibold hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>New Case</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Upcoming / Overdue Deadlines Preview */}
                  <div className="p-5 rounded-md bg-surface-container border border-outline flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-title text-[15px] font-semibold text-on-surface">
                        Upcoming &amp; Overdue Deadlines
                      </h3>
                      <button
                        type="button"
                        onClick={() => handleSelectSidebarSection('deadlines')}
                        className="text-[12px] font-semibold text-cyan-accent hover:underline"
                      >
                        View all
                      </button>
                    </div>
                    {deadlineCases.length === 0 ? (
                      <p className="text-[13px] text-on-surface-variant">
                        No due dates assigned to your local cases.
                      </p>
                    ) : (
                      <ul className="divide-y divide-outline">
                        {deadlineCases.slice(0, 4).map(({ investigation, deadline }) => (
                          <li key={investigation.id} className="py-2.5 flex items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => handleOpenCaseDetail(investigation.id)}
                              className="text-left min-w-0 hover:text-cyan-accent transition-colors"
                            >
                              <p className="text-[13px] font-semibold text-on-surface truncate">
                                {investigation.title}
                              </p>
                              <p className="font-mono text-[11px] text-on-surface-variant">
                                {investigation.categoryLabel}
                              </p>
                            </button>
                            <span
                              className={`font-mono text-[11px] font-semibold shrink-0 ${
                                deadline.state === 'overdue'
                                  ? 'text-error'
                                  : deadline.state === 'due-soon'
                                  ? 'text-warning'
                                  : 'text-on-surface-variant'
                              }`}
                            >
                              {deadline.label}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Recent Activity Preview */}
                  <div className="p-5 rounded-md bg-surface-container border border-outline flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-title text-[15px] font-semibold text-on-surface">
                        Recent Workspace Activity
                      </h3>
                      <button
                        type="button"
                        onClick={() => handleSelectSidebarSection('timeline')}
                        className="text-[12px] font-semibold text-cyan-accent hover:underline"
                      >
                        View timeline
                      </button>
                    </div>
                    {aggregatedTimeline.length === 0 ? (
                      <p className="text-[13px] text-on-surface-variant">No activity logged yet.</p>
                    ) : (
                      <ul className="divide-y divide-outline">
                        {aggregatedTimeline.slice(0, 4).map(({ event, parentCase }) => (
                          <li key={event.id} className="py-2.5 flex flex-col gap-0.5">
                            <button
                              type="button"
                              onClick={() => handleOpenCaseDetail(parentCase.id)}
                              className="text-left text-[13px] font-semibold text-on-surface hover:text-cyan-accent truncate"
                            >
                              {parentCase.title}
                            </button>
                            <p className="text-[12px] text-on-surface-variant">{event.message}</p>
                            <p className="font-mono text-[11px] text-on-surface-variant/80">
                              {formatReadableTimestamp(event.timestamp)}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. CASES LIST */}
          {section === 'cases' && !selectedCase && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline text-[20px] font-bold text-on-surface">
                    Local Cases
                  </h2>
                  <p className="font-mono text-[12px] text-on-surface-variant tabular-nums mt-0.5">
                    Showing {filteredCases.length} of {cases.length} local{' '}
                    {cases.length === 1 ? 'case' : 'cases'}
                  </p>
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearCaseFilters}
                    className="px-3 py-1.5 rounded border border-outline text-[12px] font-semibold text-cyan-accent hover:border-cyan-accent/50"
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              {/* Search, Filters & Sort Controls */}
              <div className="p-4 rounded-md bg-surface-container border border-outline flex flex-col gap-3">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-6 relative">
                    <Search
                      className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search title, client/ref, tags, or summary..."
                      aria-label="Search cases"
                      className="w-full pl-9 pr-3.5 py-2 rounded bg-surface border border-outline text-[13px] text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-cyan-accent"
                    />
                  </div>

                  <label className="md:col-span-3 flex items-center gap-2">
                    <span className="sr-only">Filter by category</span>
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      aria-label="Filter by service category"
                      className="w-full px-3 py-2 rounded bg-surface border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
                    >
                      <option value="All">All Categories</option>
                      {SERVICES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="md:col-span-3 flex items-center gap-2">
                    <span className="sr-only">Sort cases</span>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as CaseSortOption)}
                      aria-label="Sort cases"
                      className="w-full px-3 py-2 rounded bg-surface border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
                    >
                      <option value="newest">Sort: Newest</option>
                      <option value="oldest">Sort: Oldest</option>
                      <option value="dueDate">Sort: Due Date</option>
                      <option value="priority">Sort: Priority</option>
                      <option value="risk">Sort: Risk</option>
                      <option value="title">Sort: Title (A–Z)</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    aria-label="Filter by status"
                    className="w-full px-3 py-2 rounded bg-surface border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
                  >
                    <option value="All">All Statuses</option>
                    {CASE_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        Status: {s}
                      </option>
                    ))}
                  </select>

                  <select
                    value={riskFilter}
                    onChange={(e) => setRiskFilter(e.target.value)}
                    aria-label="Filter by risk"
                    className="w-full px-3 py-2 rounded bg-surface border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
                  >
                    <option value="All">All Risk Levels</option>
                    {CASE_RISKS.map((r) => (
                      <option key={r} value={r}>
                        Risk: {r}
                      </option>
                    ))}
                  </select>

                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    aria-label="Filter by priority"
                    className="w-full px-3 py-2 rounded bg-surface border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
                  >
                    <option value="All">All Priorities</option>
                    {CASE_PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        Priority: {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Empty Cases / No Results / Cases List */}
              {cases.length === 0 ? (
                <div className="p-10 rounded-md bg-surface-container border border-outline text-center flex flex-col items-center gap-4">
                  <h3 className="font-title text-[18px] font-semibold text-on-surface">
                    No cases created yet
                  </h3>
                  <p className="font-body text-[14px] text-on-surface-variant max-w-md">
                    Create a local case to start tracking objectives, checklists, evidence URLs,
                    deadlines, and notes in this browser.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenNewCase}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-cyan-accent text-on-cyan-accent text-[13px] font-semibold hover:opacity-90"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>New Case</span>
                  </button>
                </div>
              ) : filteredCases.length === 0 ? (
                <div className="p-10 rounded-md bg-surface-container border border-outline text-center flex flex-col items-center gap-4">
                  <h3 className="font-title text-[18px] font-semibold text-on-surface">
                    No matching cases found
                  </h3>
                  <p className="font-body text-[14px] text-on-surface-variant max-w-md">
                    Your search or filter selection matched 0 local cases.
                  </p>
                  <button
                    type="button"
                    onClick={clearCaseFilters}
                    className="px-4 py-2 rounded border border-outline bg-surface text-[13px] font-semibold text-cyan-accent hover:border-cyan-accent/50"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {filteredCases.map((item) => {
                    const deadline = getDeadlineInfo(item.dueDate, item.status);
                    const doneTasks = item.checklist.filter((t) => t.completed).length;
                    return (
                      <article
                        key={item.id}
                        className="p-5 rounded-md bg-surface-container border border-outline hover:border-cyan-accent/50 transition-colors flex flex-col gap-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] text-on-surface-variant">
                              <span className="text-cyan-accent font-medium">{item.id}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.categoryLabel}</span>
                              <span aria-hidden="true">·</span>
                              <span className={`font-semibold ${statusTextClass(item.status)}`}>
                                {item.status}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className={`font-semibold ${riskTextClass(item.risk)}`}>
                                {item.risk} Risk
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{item.priority} Priority</span>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleOpenCaseDetail(item.id)}
                              className="text-left font-title text-[17px] font-semibold text-on-surface hover:text-cyan-accent transition-colors mt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded"
                            >
                              {item.title}
                            </button>

                            <p className="font-body text-[13px] text-on-surface-variant line-clamp-2 mt-1">
                              {item.summary}
                            </p>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 font-mono text-[11px] text-on-surface-variant tabular-nums">
                              {item.clientRef && <span>Ref: {item.clientRef}</span>}
                              <span>
                                Checklist: {doneTasks}/{item.checklist.length}
                              </span>
                              <span>Evidence: {item.evidence.length}</span>
                              <span
                                className={
                                  deadline.state === 'overdue'
                                    ? 'text-error font-semibold'
                                    : deadline.state === 'due-soon'
                                    ? 'text-warning font-semibold'
                                    : ''
                                }
                              >
                                {deadline.label}
                              </span>
                              {item.tags.length > 0 && <span>Tags: {item.tags.join(', ')}</span>}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleOpenCaseDetail(item.id)}
                              className="px-3 py-1.5 rounded bg-cyan-accent text-on-cyan-accent text-[12px] font-semibold hover:opacity-90"
                            >
                              Open
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenEditCase(item)}
                              aria-label={`Edit ${item.title}`}
                              className="p-2 rounded border border-outline bg-surface text-on-surface-variant hover:text-cyan-accent hover:border-cyan-accent/50"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDuplicateCase(item)}
                              aria-label={`Duplicate ${item.title}`}
                              className="p-2 rounded border border-outline bg-surface text-on-surface-variant hover:text-cyan-accent hover:border-cyan-accent/50"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            {pendingDeleteId === item.id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteCase(item.id);
                                    setPendingDeleteId(null);
                                  }}
                                  className="px-2.5 py-1.5 rounded bg-error text-on-error text-[11px] font-semibold"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPendingDeleteId(null)}
                                  className="px-2 py-1.5 rounded border border-outline text-[11px] text-on-surface-variant"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(item.id)}
                                aria-label={`Delete ${item.title}`}
                                className="p-2 rounded border border-outline bg-surface text-on-surface-variant hover:text-error hover:border-error/50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 3. EVIDENCE VIEW */}
          {section === 'evidence' && (
            <div className="flex flex-col gap-5">
              <div>
                <h2 className="font-headline text-[20px] font-bold text-on-surface">
                  Evidence &amp; Source Log (All Local Cases)
                </h2>
                <p className="font-body text-[13px] text-on-surface-variant mt-0.5">
                  Browse source records across cases or open any case to add or edit entries.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={evidenceSearch}
                    onChange={(e) => setEvidenceSearch(e.target.value)}
                    placeholder="Search evidence title, URL, or notes..."
                    aria-label="Search evidence entries"
                    className="w-full pl-9 pr-3.5 py-2 rounded bg-surface-container border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
                  />
                </div>

                <select
                  value={evidenceTypeFilter}
                  onChange={(e) => setEvidenceTypeFilter(e.target.value)}
                  aria-label="Filter evidence by source type"
                  className="w-full px-3 py-2 rounded bg-surface-container border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
                >
                  <option value="All">All Source Types</option>
                  {EVIDENCE_SOURCE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {aggregatedEvidence.length === 0 ? (
                <div className="p-10 rounded-md bg-surface-container border border-outline text-center flex flex-col items-center gap-3">
                  <p className="font-title text-[17px] font-semibold text-on-surface">
                    {overviewStats.evidenceCount === 0
                      ? 'No evidence entries logged yet'
                      : 'No matching evidence entries'}
                  </p>
                  <p className="font-body text-[13px] text-on-surface-variant max-w-md">
                    {overviewStats.evidenceCount === 0
                      ? 'Create or open a local case and add public-source URLs, hashes, and capture dates inside its Evidence Log tab.'
                      : 'Clear your evidence search or source type filter to view all entries.'}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {aggregatedEvidence.map(({ evidence, parentCase }) => (
                    <article
                      key={evidence.id}
                      className="p-4 rounded-md bg-surface-container border border-outline flex flex-col gap-2"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="font-title text-[15px] font-semibold text-on-surface">
                            {evidence.title}
                          </h3>
                          <p className="font-mono text-[11px] text-on-surface-variant mt-0.5">
                            {evidence.sourceType} · {evidence.reliability} · Observed{' '}
                            {evidence.dateObserved}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleOpenCaseDetail(parentCase.id)}
                          className="text-[12px] font-semibold text-cyan-accent hover:underline shrink-0"
                        >
                          Case: {parentCase.title}
                        </button>
                      </div>
                      {evidence.sourceUrl && (
                        <a
                          href={evidence.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono text-[12px] text-cyan-accent hover:underline break-all self-start"
                        >
                          <span>{evidence.sourceUrl}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      )}
                      {evidence.hash && (
                        <p className="font-mono text-[11px] text-on-surface-variant break-all">
                          Hash: {evidence.hash}
                        </p>
                      )}
                      {evidence.notes && (
                        <p className="text-[13px] text-on-surface-variant">{evidence.notes}</p>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 4. TIMELINE VIEW */}
          {section === 'timeline' && (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline text-[20px] font-bold text-on-surface">
                    Aggregated Activity Timeline
                  </h2>
                  <p className="font-body text-[13px] text-on-surface-variant mt-0.5">
                    Automatic log of local case creations, status changes, checklist updates, notes,
                    and evidence edits.
                  </p>
                </div>

                <select
                  value={timelineCategoryFilter}
                  onChange={(e) =>
                    setTimelineCategoryFilter(e.target.value as 'All' | ActivityCategory)
                  }
                  aria-label="Filter timeline by event category"
                  className="px-3 py-2 rounded bg-surface-container border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
                >
                  <option value="All">All Activity</option>
                  <option value="case">Case Events</option>
                  <option value="status">Status / Risk / Priority</option>
                  <option value="checklist">Checklist</option>
                  <option value="evidence">Evidence</option>
                  <option value="note">Notes</option>
                </select>
              </div>

              {aggregatedTimeline.length === 0 ? (
                <div className="p-10 rounded-md bg-surface-container border border-outline text-center">
                  <p className="font-title text-[17px] font-semibold text-on-surface">
                    No activity recorded yet
                  </p>
                  <p className="font-body text-[13px] text-on-surface-variant mt-1">
                    Activity events appear automatically as you create and update local cases.
                  </p>
                </div>
              ) : (
                <ol className="divide-y divide-outline border border-outline rounded-md bg-surface-container">
                  {aggregatedTimeline.map(({ event, parentCase }) => (
                    <li
                      key={event.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] uppercase text-cyan-accent">
                            {event.category}
                          </span>
                          <span className="text-outline" aria-hidden="true">·</span>
                          <button
                            type="button"
                            onClick={() => handleOpenCaseDetail(parentCase.id)}
                            className="text-[13px] font-semibold text-on-surface hover:text-cyan-accent truncate"
                          >
                            {parentCase.title}
                          </button>
                        </div>
                        <p className="text-[13px] text-on-surface-variant mt-1">{event.message}</p>
                      </div>
                      <span className="font-mono text-[11px] text-on-surface-variant tabular-nums shrink-0">
                        {formatReadableTimestamp(event.timestamp)}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}

          {/* 5. DEADLINES VIEW */}
          {section === 'deadlines' && (
            <div className="flex flex-col gap-5">
              <div>
                <h2 className="font-headline text-[20px] font-bold text-on-surface">
                  Deadlines &amp; Local Due Dates
                </h2>
                <p className="font-body text-[13px] text-on-surface-variant mt-0.5">
                  Sorted by due date using your browser’s current local date (no push or email
                  notifications are sent).
                </p>
              </div>

              {deadlineCases.length === 0 ? (
                <div className="p-10 rounded-md bg-surface-container border border-outline text-center flex flex-col items-center gap-3">
                  <p className="font-title text-[17px] font-semibold text-on-surface">
                    No deadlines scheduled
                  </p>
                  <p className="font-body text-[13px] text-on-surface-variant max-w-md">
                    Add a due date when creating or editing a case to track overdue and upcoming
                    milestones here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-outline border border-outline rounded-md bg-surface-container">
                  {deadlineCases.map(({ investigation, deadline }) => (
                    <div
                      key={investigation.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] text-on-surface-variant">
                          <span className="text-cyan-accent">{investigation.id}</span>
                          <span aria-hidden="true">·</span>
                          <span>{investigation.status}</span>
                          <span aria-hidden="true">·</span>
                          <span>{investigation.priority} Priority</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleOpenCaseDetail(investigation.id)}
                          className="text-left font-title text-[16px] font-semibold text-on-surface hover:text-cyan-accent mt-1"
                        >
                          {investigation.title}
                        </button>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <span className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                          Due: {formatShortDate(investigation.dueDate)}
                        </span>
                        <span
                          className={`font-mono text-[12px] font-semibold ${
                            deadline.state === 'overdue'
                              ? 'text-error'
                              : deadline.state === 'due-soon'
                              ? 'text-warning'
                              : deadline.state === 'completed'
                              ? 'text-success'
                              : 'text-cyan-accent'
                          }`}
                        >
                          {deadline.label}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 6. REPORTS / DATA VIEW */}
          {section === 'reports' && (
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="font-headline text-[20px] font-bold text-on-surface">
                  Reports, Backup &amp; Local Storage Data
                </h2>
                <p className="font-body text-[13px] text-on-surface-variant mt-0.5">
                  Export your local workspace to JSON, import a saved JSON backup, print a readable
                  PDF report, or reset browser storage.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Print / PDF Report Card */}
                <div className="p-5 rounded-md bg-surface-container border border-outline flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-title text-[16px] font-semibold text-on-surface">
                      Print / Save as PDF
                    </h3>
                    <p className="font-body text-[13px] leading-[20px] text-on-surface-variant mt-1">
                      Generates a clean print layout (hiding sidebar and dashboard controls) for the
                      workspace overview. You can also print individual case reports from inside any
                      case.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPrintReport('overview')}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-cyan-accent text-on-cyan-accent text-[13px] font-semibold hover:opacity-90 self-start"
                  >
                    <Printer className="w-4 h-4" aria-hidden="true" />
                    <span>Print Workspace Overview</span>
                  </button>
                </div>

                {/* Export All JSON Card */}
                <div className="p-5 rounded-md bg-surface-container border border-outline flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-title text-[16px] font-semibold text-on-surface">
                      Export All Workspace Data (JSON)
                    </h3>
                    <p className="font-body text-[13px] leading-[20px] text-on-surface-variant mt-1">
                      Download all {cases.length} local {cases.length === 1 ? 'case' : 'cases'},
                      checklists, evidence logs, notes, and activity events as a portable JSON file.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onExportAllJson}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-outline bg-surface text-[13px] font-semibold text-on-surface hover:border-cyan-accent/60 hover:text-cyan-accent self-start transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download Backup JSON</span>
                  </button>
                </div>
              </div>

              {/* Import JSON Section */}
              <div className="p-6 rounded-md bg-surface-container border border-outline flex flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="font-title text-[16px] font-semibold text-on-surface">
                      Import JSON Backup
                    </h3>
                    <p className="font-body text-[13px] leading-[20px] text-on-surface-variant mt-1">
                      Select a previously exported JSON file. Records are validated before you choose
                      whether to merge with existing records or replace your local workspace.
                    </p>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleFileChange}
                    className="hidden"
                    aria-label="Choose JSON backup file"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-electric-blue text-on-electric-blue text-[13px] font-semibold hover:opacity-90 shrink-0"
                  >
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    <span>Select JSON File</span>
                  </button>
                </div>

                {importError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded bg-error-container border border-error/40 text-on-error-container text-[13px]"
                  >
                    {importError}
                  </div>
                )}

                {pendingImportCases && (
                  <div className="p-4 rounded bg-surface border border-cyan-accent/40 flex flex-col gap-3">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-cyan-accent shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="text-[13px]">
                        <p className="font-semibold text-on-surface">
                          Ready to import {pendingImportCases.length}{' '}
                          {pendingImportCases.length === 1 ? 'case' : 'cases'} from{' '}
                          <span className="font-mono text-cyan-accent">{pendingImportFileName}</span>
                        </p>
                        <p className="text-on-surface-variant mt-0.5">
                          Choose <strong>Merge</strong> to add new records without deleting existing
                          local cases (duplicate IDs will receive a fresh ID), or{' '}
                          <strong>Replace</strong> to overwrite your current browser workspace.
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => confirmImport('merge')}
                        className="px-4 py-2 rounded bg-cyan-accent text-on-cyan-accent text-[12px] font-semibold hover:opacity-90"
                      >
                        Confirm Merge ({pendingImportCases.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => confirmImport('replace')}
                        className="px-4 py-2 rounded bg-warning text-on-warning text-[12px] font-semibold hover:opacity-90"
                      >
                        Confirm Replace All
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPendingImportCases(null);
                          setPendingImportFileName('');
                        }}
                        className="px-3 py-2 rounded border border-outline text-[12px] text-on-surface-variant hover:text-on-surface"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Clear Local Workspace Data */}
              <div className="p-6 rounded-md bg-surface-container border border-error/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Database className="w-5 h-5 text-error shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="font-title text-[16px] font-semibold text-on-surface">
                      Clear Local Workspace Data
                    </h3>
                    <p className="font-body text-[13px] text-on-surface-variant mt-0.5">
                      Permanently remove all locally stored cases, checklists, evidence entries,
                      notes, and activity logs from this browser’s localStorage.
                    </p>
                  </div>
                </div>

                {confirmClearAll ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onClearAllLocalData();
                        setConfirmClearAll(false);
                        setActiveCaseId(null);
                      }}
                      className="px-4 py-2 rounded bg-error text-on-error text-[12px] font-semibold hover:opacity-90"
                    >
                      Confirm Clear All
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(false)}
                      className="px-3 py-2 rounded border border-outline text-[12px] text-on-surface-variant hover:text-on-surface"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={cases.length === 0}
                    onClick={() => setConfirmClearAll(true)}
                    className="px-4 py-2.5 rounded border border-error/50 text-error text-[13px] font-semibold hover:bg-error-container/30 disabled:opacity-45 disabled:cursor-not-allowed transition-colors shrink-0"
                  >
                    Clear Local Data
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
