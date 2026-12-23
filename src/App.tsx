import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  buildNewInvestigationCase,
  CaseFormModal,
  type CaseFormData,
} from './components/CaseFormModal';
import { Header, type ActiveView } from './components/Header';
import { Homepage } from './components/Homepage';
import { IntakeModal } from './components/IntakeModal';
import { InvestigationDashboard } from './components/InvestigationDashboard';
import { PrintReportView } from './components/PrintReportView';
import { ServiceDetailModal } from './components/ServiceDetailModal';
import { SERVICES } from './data/osintData';
import type {
  ActivityEvent,
  CasePriority,
  CaseRisk,
  CaseStatus,
  EvidenceItem,
  InvestigationCase,
  ServiceId,
  ServiceItem,
} from './types';
import {
  buildWorkspaceBackup,
  clearWorkspaceStorage,
  loadWorkspaceFromStorage,
  nowIsoTimestamp,
  saveWorkspaceToStorage,
  todayDateString,
} from './utils/workspaceStorage';

function prependActivity(
  events: ActivityEvent[],
  category: ActivityEvent['category'],
  message: string,
  timestamp: string
): ActivityEvent[] {
  const entry: ActivityEvent = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    category,
    message,
    timestamp,
  };
  return [entry, ...events];
}

export default function App() {
  const [initialLoad] = useState(loadWorkspaceFromStorage);
  const [cases, setCases] = useState<InvestigationCase[]>(initialLoad.cases);
  const [storageWarning, setStorageWarning] = useState<string | null>(
    initialLoad.storageWarning
  );

  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [intakeOpen, setIntakeOpen] = useState(false);
  const [intakeDefaultServiceId, setIntakeDefaultServiceId] =
    useState<ServiceId>('background-check');

  const [caseFormOpen, setCaseFormOpen] = useState(false);
  const [editingCase, setEditingCase] = useState<InvestigationCase | null>(null);

  const [printState, setPrintState] = useState<{
    mode: 'overview' | 'case';
    selectedCase: InvestigationCase | null;
  }>({ mode: 'overview', selectedCase: null });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveWorkspaceToStorage(cases);
  }, [cases]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const scrollToSection = (sectionId: string) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = prefersReduced ? 'auto' : 'smooth';
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        const target = document.getElementById(sectionId);
        if (target) {
          target.scrollIntoView({ behavior, block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior });
        }
      }, 40);
    });
  };

  const handleNavigate = (view: ActiveView, sectionId?: string) => {
    setActiveView(view);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (view === 'dashboard') {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      return;
    }

    if (sectionId) {
      scrollToSection(sectionId);
    } else {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  };

  const handleOpenDashboard = () => {
    setActiveView('dashboard');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const handleOpenIntake = (serviceId?: ServiceId) => {
    setIntakeDefaultServiceId(serviceId ?? 'background-check');
    setIntakeOpen(true);
  };

  const handleOpenNewCase = () => {
    setEditingCase(null);
    setCaseFormOpen(true);
  };

  const handleOpenEditCase = (investigation: InvestigationCase) => {
    setEditingCase(investigation);
    setCaseFormOpen(true);
  };

  const handleSaveCase = (data: CaseFormData, existingId?: string) => {
    if (!existingId) {
      const created = buildNewInvestigationCase(data);
      setCases((prev) => [created, ...prev]);
      showToast(`Case ${created.id} created.`);
      return;
    }

    const now = nowIsoTimestamp();
    const service = SERVICES.find((s) => s.id === data.category) ?? SERVICES[0];

    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== existingId) return c;
        const changes: string[] = [];
        if (c.title !== data.title) changes.push('title');
        if (c.status !== data.status) changes.push(`status (${c.status} -> ${data.status})`);
        if (c.risk !== data.risk) changes.push(`risk (${c.risk} -> ${data.risk})`);
        if (c.priority !== data.priority) changes.push(`priority (${c.priority} -> ${data.priority})`);
        if (c.dueDate !== data.dueDate) changes.push('due date');
        if (c.summary !== data.summary) changes.push('summary');

        const summaryNote =
          changes.length > 0 ? `Edited case (${changes.join(', ')})` : 'Case metadata saved';

        return {
          ...c,
          title: data.title,
          clientRef: data.clientRef,
          category: service.id,
          categoryLabel: service.title,
          status: data.status,
          risk: data.risk,
          priority: data.priority,
          region: data.region,
          dueDate: data.dueDate,
          tags: data.tags,
          summary: data.summary,
          updatedAt: now,
          activity: prependActivity(c.activity, 'case', summaryNote, now),
        };
      })
    );
    showToast(`Case ${existingId} updated.`);
  };

  const handleDuplicateCase = (source: InvestigationCase) => {
    const now = nowIsoTimestamp();
    const datePart = todayDateString().replace(/-/g, '');
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    const duplicateId = `CASE-${datePart}-${rand}`;

    const duplicated: InvestigationCase = {
      ...source,
      id: duplicateId,
      title: `${source.title} (Copy)`,
      status: 'New',
      createdAt: now,
      updatedAt: now,
      checklist: source.checklist.map((item) => ({
        ...item,
        id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      })),
      evidence: source.evidence.map((ev) => ({
        ...ev,
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      })),
      notes: source.notes.map((n) => ({
        ...n,
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      })),
      activity: [
        {
          id: `act-${Date.now()}`,
          category: 'case',
          message: `Duplicated from ${source.id}`,
          timestamp: now,
        },
      ],
    };

    setCases((prev) => [duplicated, ...prev]);
    showToast(`Duplicated case as ${duplicateId}.`);
  };

  const handleDeleteCase = (caseId: string) => {
    setCases((prev) => prev.filter((c) => c.id !== caseId));
    showToast(`Case ${caseId} deleted.`);
  };

  const handleChangeStatus = (caseId: string, status: CaseStatus) => {
    const now = nowIsoTimestamp();
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              status,
              updatedAt: now,
              activity: prependActivity(
                c.activity,
                'status',
                `Status changed from ${c.status} to ${status}`,
                now
              ),
            }
          : c
      )
    );
    showToast(`Status updated to ${status}.`);
  };

  const handleChangeRisk = (caseId: string, risk: CaseRisk) => {
    const now = nowIsoTimestamp();
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              risk,
              updatedAt: now,
              activity: prependActivity(
                c.activity,
                'status',
                `Risk changed from ${c.risk} to ${risk}`,
                now
              ),
            }
          : c
      )
    );
    showToast(`Risk updated to ${risk}.`);
  };

  const handleChangePriority = (caseId: string, priority: CasePriority) => {
    const now = nowIsoTimestamp();
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              priority,
              updatedAt: now,
              activity: prependActivity(
                c.activity,
                'status',
                `Priority changed from ${c.priority} to ${priority}`,
                now
              ),
            }
          : c
      )
    );
    showToast(`Priority updated to ${priority}.`);
  };

  const handleAddChecklistItem = (caseId: string, text: string) => {
    const now = nowIsoTimestamp();
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              updatedAt: now,
              checklist: [
                ...c.checklist,
                {
                  id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  text,
                  completed: false,
                  createdAt: now,
                },
              ],
              activity: prependActivity(
                c.activity,
                'checklist',
                `Added checklist task: "${text}"`,
                now
              ),
            }
          : c
      )
    );
    showToast('Checklist task added.');
  };

  const handleToggleChecklistItem = (caseId: string, itemId: string) => {
    const now = nowIsoTimestamp();
    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== caseId) return c;
        const target = c.checklist.find((i) => i.id === itemId);
        if (!target) return c;
        const nextCompleted = !target.completed;
        return {
          ...c,
          updatedAt: now,
          checklist: c.checklist.map((i) =>
            i.id === itemId ? { ...i, completed: nextCompleted } : i
          ),
          activity: prependActivity(
            c.activity,
            'checklist',
            `${nextCompleted ? 'Completed' : 'Reopened'} task: "${target.text}"`,
            now
          ),
        };
      })
    );
  };

  const handleDeleteChecklistItem = (caseId: string, itemId: string) => {
    const now = nowIsoTimestamp();
    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== caseId) return c;
        const target = c.checklist.find((i) => i.id === itemId);
        return {
          ...c,
          updatedAt: now,
          checklist: c.checklist.filter((i) => i.id !== itemId),
          activity: prependActivity(
            c.activity,
            'checklist',
            `Removed checklist task: "${target?.text ?? 'Task'}"`,
            now
          ),
        };
      })
    );
    showToast('Checklist task removed.');
  };

  const handleAddNote = (caseId: string, text: string) => {
    const now = nowIsoTimestamp();
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              updatedAt: now,
              notes: [
                {
                  id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  text,
                  timestamp: now,
                },
                ...c.notes,
              ],
              activity: prependActivity(c.activity, 'note', 'Added analyst note', now),
            }
          : c
      )
    );
    showToast('Note saved.');
  };

  const handleDeleteNote = (caseId: string, noteId: string) => {
    const now = nowIsoTimestamp();
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              updatedAt: now,
              notes: c.notes.filter((n) => n.id !== noteId),
              activity: prependActivity(c.activity, 'note', 'Deleted analyst note', now),
            }
          : c
      )
    );
    showToast('Note deleted.');
  };

  const handleAddEvidence = (
    caseId: string,
    evidence: Omit<EvidenceItem, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = nowIsoTimestamp();
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              updatedAt: now,
              evidence: [
                {
                  ...evidence,
                  id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  createdAt: now,
                  updatedAt: now,
                },
                ...c.evidence,
              ],
              activity: prependActivity(
                c.activity,
                'evidence',
                `Added evidence entry: "${evidence.title}"`,
                now
              ),
            }
          : c
      )
    );
    showToast('Evidence entry added.');
  };

  const handleUpdateEvidence = (
    caseId: string,
    evidenceId: string,
    evidence: Omit<EvidenceItem, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const now = nowIsoTimestamp();
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              updatedAt: now,
              evidence: c.evidence.map((ev) =>
                ev.id === evidenceId ? { ...ev, ...evidence, updatedAt: now } : ev
              ),
              activity: prependActivity(
                c.activity,
                'evidence',
                `Updated evidence entry: "${evidence.title}"`,
                now
              ),
            }
          : c
      )
    );
    showToast('Evidence entry updated.');
  };

  const handleDeleteEvidence = (caseId: string, evidenceId: string) => {
    const now = nowIsoTimestamp();
    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== caseId) return c;
        const target = c.evidence.find((ev) => ev.id === evidenceId);
        return {
          ...c,
          updatedAt: now,
          evidence: c.evidence.filter((ev) => ev.id !== evidenceId),
          activity: prependActivity(
            c.activity,
            'evidence',
            `Removed evidence entry: "${target?.title ?? 'Entry'}"`,
            now
          ),
        };
      })
    );
    showToast('Evidence entry removed.');
  };

  const triggerJsonDownload = (data: unknown, filename: string) => {
    const payload = JSON.stringify(data, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportCaseJson = (investigation: InvestigationCase) => {
    triggerJsonDownload(investigation, `${investigation.id.toLowerCase()}.json`);
    showToast(`Exported ${investigation.id}.json.`);
  };

  const handleExportAllJson = () => {
    const backup = buildWorkspaceBackup(cases);
    triggerJsonDownload(
      backup,
      `abhijit-investigation-dashboard-${todayDateString()}.json`
    );
    showToast(`Exported ${cases.length} local ${cases.length === 1 ? 'case' : 'cases'}.`);
  };

  const handleImportCases = (imported: InvestigationCase[], mode: 'replace' | 'merge') => {
    if (mode === 'replace') {
      setCases(imported);
      showToast(`Replaced workspace with ${imported.length} imported case(s).`);
      return;
    }

    setCases((prev) => {
      const existingIds = new Set(prev.map((c) => c.id));
      const mergedIncoming = imported.map((item) => {
        if (!existingIds.has(item.id)) {
          existingIds.add(item.id);
          return item;
        }
        const freshId = `${item.id}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
        existingIds.add(freshId);
        return { ...item, id: freshId };
      });
      return [...mergedIncoming, ...prev];
    });
    showToast(`Merged ${imported.length} imported case(s) into workspace.`);
  };

  const handleClearAllLocalData = () => {
    setCases([]);
    clearWorkspaceStorage();
    showToast('All local workspace data cleared.');
  };

  const handlePrintReport = (
    mode: 'overview' | 'case',
    selectedCase?: InvestigationCase
  ) => {
    setPrintState({
      mode,
      selectedCase: selectedCase ?? null,
    });
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        window.print();
      }, 60);
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface overflow-x-hidden">
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        onOpenIntake={() => handleOpenIntake()}
      />

      <main className="flex-1">
        {activeView === 'home' ? (
          <div className="no-print">
            <Homepage
              localWorkspaceCount={cases.length}
              onOpenDashboard={handleOpenDashboard}
              onSelectService={(service) => setSelectedService(service)}
              onOpenIntake={() => handleOpenIntake()}
              onScrollToSection={scrollToSection}
            />
          </div>
        ) : (
          <>
            <InvestigationDashboard
              cases={cases}
              storageWarning={storageWarning}
              onDismissStorageWarning={() => setStorageWarning(null)}
              onBackHome={() => handleNavigate('home', 'home')}
              onOpenNewCase={handleOpenNewCase}
              onOpenEditCase={handleOpenEditCase}
              onDuplicateCase={handleDuplicateCase}
              onDeleteCase={handleDeleteCase}
              onChangeStatus={handleChangeStatus}
              onChangeRisk={handleChangeRisk}
              onChangePriority={handleChangePriority}
              onAddChecklistItem={handleAddChecklistItem}
              onToggleChecklistItem={handleToggleChecklistItem}
              onDeleteChecklistItem={handleDeleteChecklistItem}
              onAddNote={handleAddNote}
              onDeleteNote={handleDeleteNote}
              onAddEvidence={handleAddEvidence}
              onUpdateEvidence={handleUpdateEvidence}
              onDeleteEvidence={handleDeleteEvidence}
              onExportCaseJson={handleExportCaseJson}
              onExportAllJson={handleExportAllJson}
              onImportCases={handleImportCases}
              onClearAllLocalData={handleClearAllLocalData}
              onPrintReport={handlePrintReport}
            />

            <PrintReportView
              mode={printState.mode}
              cases={cases}
              selectedCase={printState.selectedCase}
            />
          </>
        )}
      </main>

      {/* Dialogs */}
      <ServiceDetailModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onStartBrief={(service) => {
          setSelectedService(null);
          handleOpenIntake(service.id);
        }}
      />

      <IntakeModal
        isOpen={intakeOpen}
        defaultServiceId={intakeDefaultServiceId}
        onClose={() => setIntakeOpen(false)}
      />

      <CaseFormModal
        isOpen={caseFormOpen}
        editingCase={editingCase}
        onClose={() => {
          setCaseFormOpen(false);
          setEditingCase(null);
        }}
        onSaveCase={handleSaveCase}
      />

      {/* Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-[60] flex items-center gap-2.5 px-4 py-3 rounded-md bg-surface-container-high border border-cyan-accent/40 text-on-surface text-[13px] font-semibold no-print"
        >
          <CheckCircle2 className="w-4 h-4 text-cyan-accent shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
