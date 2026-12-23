import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { CaseDossierDrawer } from './components/CaseDossierDrawer';
import { CreateRecordModal } from './components/CreateRecordModal';
import { Header, type ActiveView } from './components/Header';
import { Homepage } from './components/Homepage';
import { IntakeModal } from './components/IntakeModal';
import { InvestigationDashboard } from './components/InvestigationDashboard';
import { ServiceDetailModal } from './components/ServiceDetailModal';
import type {
  CaseFinding,
  CasePriorityRisk,
  CaseStatus,
  InvestigationCase,
  ServiceId,
  ServiceItem,
} from './types';

const STORAGE_KEY = 'abhijit_osint_workspace_v2';

function loadLocalRecords(): InvestigationCase[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as InvestigationCase[];
    }
    return [];
  } catch {
    return [];
  }
}

export default function App() {
  const [cases, setCases] = useState<InvestigationCase[]>(loadLocalRecords);
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);

  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [intakeOpen, setIntakeOpen] = useState(false);
  const [intakeDefaultServiceId, setIntakeDefaultServiceId] =
    useState<ServiceId>('background-check');
  const [createRecordOpen, setCreateRecordOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
    } catch {
      // Ignore storage quota errors
    }
  }, [cases]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const selectedCase = useMemo(
    () => cases.find((c) => c.id === selectedCaseId) ?? null,
    [cases, selectedCaseId]
  );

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
    if (view === 'dashboard') {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      return;
    }

    if (sectionId) {
      scrollToSection(sectionId);
    } else {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  const handleCreateRecord = (record: InvestigationCase) => {
    setCases((prev) => [record, ...prev]);
    setSelectedCaseId(record.id);
    showToast(`Local record ${record.id} created.`);
  };

  const handleUpdateStatus = (caseId: string, status: CaseStatus) => {
    const today = new Date().toISOString().slice(0, 10);
    setCases((prev) =>
      prev.map((c) => (c.id === caseId ? { ...c, status, updatedAt: today } : c))
    );
    showToast(`Local status updated to ${status}.`);
  };

  const handleUpdatePriorityRisk = (caseId: string, priorityRisk: CasePriorityRisk) => {
    const today = new Date().toISOString().slice(0, 10);
    setCases((prev) =>
      prev.map((c) => (c.id === caseId ? { ...c, priorityRisk, updatedAt: today } : c))
    );
    showToast(`Priority/risk label updated to ${priorityRisk}.`);
  };

  const handleToggleFindingVerified = (caseId: string, findingId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              updatedAt: today,
              findings: c.findings.map((f) =>
                f.id === findingId ? { ...f, verified: !f.verified } : f
              ),
            }
          : c
      )
    );
  };

  const handleAddFinding = (
    caseId: string,
    finding: Omit<CaseFinding, 'id' | 'timestamp'>
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              updatedAt: today,
              findings: [
                {
                  ...finding,
                  id: `item-${Date.now()}`,
                  timestamp,
                },
                ...c.findings,
              ],
            }
          : c
      )
    );
    showToast('Checklist item added.');
  };

  const handleAddNote = (caseId: string, text: string) => {
    const today = new Date().toISOString().slice(0, 10);
    const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              updatedAt: today,
              notes: [{ id: `note-${Date.now()}`, text, timestamp }, ...c.notes],
            }
          : c
      )
    );
    showToast('Local note saved.');
  };

  const handleDeleteCase = (caseId: string) => {
    setCases((prev) => prev.filter((c) => c.id !== caseId));
    setSelectedCaseId(null);
    showToast(`Local record ${caseId} deleted.`);
  };

  const handleResetLocalData = () => {
    setCases([]);
    setSelectedCaseId(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
    showToast('All local workspace records cleared.');
  };

  const handleExportCase = (investigation: InvestigationCase) => {
    const payload = JSON.stringify(investigation, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${investigation.id.toLowerCase()}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${investigation.id}.json.`);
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
          <Homepage
            localWorkspaceCount={cases.length}
            onOpenDashboard={handleOpenDashboard}
            onSelectService={(service) => setSelectedService(service)}
            onOpenIntake={() => handleOpenIntake()}
            onScrollToSection={scrollToSection}
          />
        ) : (
          <InvestigationDashboard
            cases={cases}
            onBackHome={() => handleNavigate('home', 'home')}
            onOpenCreateRecord={() => setCreateRecordOpen(true)}
            onSelectCase={(caseId) => setSelectedCaseId(caseId)}
            onExportCase={handleExportCase}
            onResetLocalData={handleResetLocalData}
          />
        )}
      </main>

      {/* Dialogs & Drawers */}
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

      <CreateRecordModal
        isOpen={createRecordOpen}
        onClose={() => setCreateRecordOpen(false)}
        onCreateRecord={handleCreateRecord}
      />

      <CaseDossierDrawer
        investigation={selectedCase}
        onClose={() => setSelectedCaseId(null)}
        onUpdateStatus={handleUpdateStatus}
        onUpdatePriorityRisk={handleUpdatePriorityRisk}
        onToggleFindingVerified={handleToggleFindingVerified}
        onAddFinding={handleAddFinding}
        onAddNote={handleAddNote}
        onDeleteCase={handleDeleteCase}
        onExportCase={handleExportCase}
      />

      {/* Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-[60] flex items-center gap-2.5 px-4 py-3 rounded-md bg-surface-container-high border border-cyan-accent/40 text-on-surface text-[13px] font-semibold"
        >
          <CheckCircle2 className="w-4 h-4 text-cyan-accent shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
