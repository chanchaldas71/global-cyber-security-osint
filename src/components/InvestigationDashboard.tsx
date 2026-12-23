import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Eye,
  Info,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import { SERVICES, WORKSPACE_REGIONS } from '../data/osintData';
import type { CasePriorityRisk, CaseStatus, InvestigationCase } from '../types';

interface InvestigationDashboardProps {
  cases: InvestigationCase[];
  onBackHome: () => void;
  onOpenCreateRecord: () => void;
  onSelectCase: (caseId: string) => void;
  onExportCase: (investigation: InvestigationCase) => void;
  onResetLocalData: () => void;
}

const STATUS_TABS: Array<'All' | CaseStatus> = [
  'All',
  'Active',
  'In Review',
  'Completed',
  'Archived',
];

function getStatusTextClass(status: CaseStatus): string {
  switch (status) {
    case 'Active':
      return 'text-cyan-accent';
    case 'In Review':
      return 'text-warning';
    case 'Completed':
      return 'text-success';
    case 'Archived':
      return 'text-on-surface-variant';
  }
}

function getRiskTextClass(risk: CasePriorityRisk): string {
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

export function InvestigationDashboard({
  cases,
  onBackHome,
  onOpenCreateRecord,
  onSelectCase,
  onExportCase,
  onResetLocalData,
}: InvestigationDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | CaseStatus>('All');
  const [serviceFilter, setServiceFilter] = useState<string>('All');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [confirmReset, setConfirmReset] = useState(false);

  const metrics = useMemo(() => {
    const activeCount = cases.filter((c) => c.status === 'Active').length;
    const completedCount = cases.filter((c) => c.status === 'Completed').length;
    const totalChecklistItems = cases.reduce((acc, c) => acc + c.findings.length, 0);
    const verifiedChecklistItems = cases.reduce(
      (acc, c) => acc + c.findings.filter((f) => f.verified).length,
      0
    );
    return {
      activeCount,
      completedCount,
      totalChecklistItems,
      verifiedChecklistItems,
    };
  }, [cases]);

  const availableRegions = useMemo(() => {
    const set = new Set<string>(WORKSPACE_REGIONS);
    for (const c of cases) {
      if (c.region) set.add(c.region);
    }
    return Array.from(set);
  }, [cases]);

  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cases.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (serviceFilter !== 'All' && item.serviceId !== serviceFilter) return false;
      if (regionFilter !== 'All' && item.region !== regionFilter) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.subjectLabel.toLowerCase().includes(q) ||
        item.identifier.toLowerCase().includes(q) ||
        item.serviceLabel.toLowerCase().includes(q) ||
        item.objective.toLowerCase().includes(q)
      );
    });
  }, [cases, searchQuery, statusFilter, serviceFilter, regionFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-7">
      {/* Demo Workspace Notice */}
      <div className="p-4 rounded-md bg-surface-container border border-cyan-accent/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <Info className="w-5 h-5 text-cyan-accent shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <p className="font-body text-[13px] leading-[20px] text-on-surface-variant">
            <strong className="text-on-surface">Demo workspace — data stays in this browser.</strong>{' '}
            Records you create are stored only in your local browser storage and are never
            transmitted externally.
          </p>
        </div>

        {/* Reset Local Data Control with Confirmation */}
        <div className="shrink-0">
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-semibold text-error">Clear all local records?</span>
              <button
                type="button"
                onClick={() => {
                  onResetLocalData();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 rounded bg-error text-on-error text-[12px] font-semibold hover:opacity-90"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1.5 rounded border border-outline text-[12px] font-semibold text-on-surface-variant hover:text-on-surface"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={cases.length === 0}
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline bg-surface text-[12px] font-semibold text-on-surface-variant hover:text-error hover:border-error/50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Local Data</span>
            </button>
          )}
        </div>
      </div>

      {/* Top Workspace Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-outline pb-6">
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 self-start text-[13px] font-semibold text-on-surface-variant hover:text-cyan-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
          <h1 className="font-headline text-[28px] lg:text-[36px] leading-[1.2] tracking-[-0.5px] font-bold text-on-surface">
            Local Investigation Workspace
          </h1>
          <p className="font-body text-[15px] text-on-surface-variant max-w-2xl">
            Organize your own investigation checklists, status updates, analyst notes, and JSON
            exports locally in this browser.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreateRecord}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-cyan-accent text-on-cyan-accent font-label text-[14px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 self-start lg:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Create Investigation</span>
        </button>
      </div>

      {/* Local Workspace Counts Strip */}
      <section aria-label="Local workspace counts" className="flex flex-col gap-2.5">
        <p className="font-mono text-[11px] text-on-surface-variant">
          LOCAL WORKSPACE COUNTS (DERIVED SOLELY FROM YOUR BROWSER RECORDS)
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-md bg-surface-container border border-outline flex flex-col gap-1">
            <span className="font-mono text-[11px] text-on-surface-variant">LOCAL RECORDS</span>
            <span className="font-headline text-[28px] font-bold text-on-surface tabular-nums">
              {cases.length}
            </span>
          </div>
          <div className="p-5 rounded-md bg-surface-container border border-outline flex flex-col gap-1">
            <span className="font-mono text-[11px] text-on-surface-variant">LOCAL ACTIVE</span>
            <span className="font-headline text-[28px] font-bold text-cyan-accent tabular-nums">
              {metrics.activeCount}
            </span>
          </div>
          <div className="p-5 rounded-md bg-surface-container border border-outline flex flex-col gap-1">
            <span className="font-mono text-[11px] text-on-surface-variant">
              LOCAL CHECKLIST VERIFIED
            </span>
            <span className="font-headline text-[28px] font-bold text-on-surface tabular-nums">
              {metrics.verifiedChecklistItems}
              <span className="text-[15px] text-on-surface-variant font-normal">
                {' '}
                / {metrics.totalChecklistItems}
              </span>
            </span>
          </div>
          <div className="p-5 rounded-md bg-surface-container border border-outline flex flex-col gap-1">
            <span className="font-mono text-[11px] text-on-surface-variant">LOCAL COMPLETED</span>
            <span className="font-headline text-[28px] font-bold text-success tabular-nums">
              {metrics.completedCount}
            </span>
          </div>
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        {/* Segmented Status Filter */}
        <div
          role="tablist"
          aria-label="Filter local records by status"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-surface-container border border-outline self-start"
        >
          {STATUS_TABS.map((tab) => {
            const isActive = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setStatusFilter(tab)}
                className={`px-3.5 py-1.5 rounded text-[13px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent ${
                  isActive
                    ? 'bg-cyan-accent text-on-cyan-accent'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Search + Service Filter + Region Filter */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search local records..."
              aria-label="Search local investigation records"
              className="w-full pl-9 pr-3.5 py-2 rounded bg-surface-container border border-outline text-[13px] text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-cyan-accent"
            />
          </div>

          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            aria-label="Filter by service"
            className="w-full px-3 py-2 rounded bg-surface-container border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
          >
            <option value="All">All Services</option>
            {SERVICES.map((service) => (
              <option key={service.id} value={service.id}>
                {service.title}
              </option>
            ))}
          </select>

          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            aria-label="Filter by region"
            className="w-full px-3 py-2 rounded bg-surface-container border border-outline text-[13px] text-on-surface focus:outline-none focus:border-cyan-accent"
          >
            <option value="All">All Regions</option>
            <option value="Unspecified">Unspecified</option>
            {availableRegions.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Empty State or Records Table */}
      <div className="rounded-md bg-surface-container border border-outline overflow-hidden">
        {cases.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-4">
            <h2 className="font-title text-[20px] font-semibold text-on-surface">
              Your local workspace is empty
            </h2>
            <p className="font-body text-[14px] leading-[22px] text-on-surface-variant max-w-lg">
              No sample or pre-filled cases are included. Create your first local investigation
              record to track an objective, checklist findings, notes, and JSON exports inside this
              browser.
            </p>
            <button
              type="button"
              onClick={onOpenCreateRecord}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-cyan-accent text-on-cyan-accent text-[14px] font-semibold hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Create First Local Record</span>
            </button>
          </div>
        ) : filteredCases.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-4">
            <h2 className="font-title text-[18px] font-semibold text-on-surface">
              No matching local records
            </h2>
            <p className="font-body text-[14px] text-on-surface-variant max-w-md">
              Try adjusting your search query or status, service, and region filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('All');
                setServiceFilter('All');
                setRegionFilter('All');
              }}
              className="px-4 py-2 rounded border border-outline text-[13px] font-semibold text-on-surface hover:border-cyan-accent/50 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline bg-surface text-[11px] font-mono text-on-surface-variant">
                  <th className="py-3.5 px-4 font-medium whitespace-nowrap">RECORD ID</th>
                  <th className="py-3.5 px-4 font-medium">SUBJECT LABEL</th>
                  <th className="py-3.5 px-4 font-medium whitespace-nowrap">SERVICE</th>
                  <th className="py-3.5 px-4 font-medium whitespace-nowrap">REGION</th>
                  <th className="py-3.5 px-4 font-medium whitespace-nowrap">PRIORITY / RISK</th>
                  <th className="py-3.5 px-4 font-medium whitespace-nowrap">STATUS</th>
                  <th className="py-3.5 px-4 font-medium whitespace-nowrap text-right">
                    UPDATED
                  </th>
                  <th className="py-3.5 px-4 font-medium whitespace-nowrap text-right">
                    ACTIONS
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline text-[13px]">
                {filteredCases.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => onSelectCase(item.id)}
                    className="hover:bg-surface-container-high/60 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4 font-mono text-[12px] text-cyan-accent whitespace-nowrap">
                      {item.id}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="font-semibold text-on-surface truncate">{item.subjectLabel}</p>
                      {item.identifier && (
                        <p className="font-mono text-[12px] text-on-surface-variant truncate">
                          {item.identifier}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-on-surface-variant whitespace-nowrap">
                      {item.serviceLabel}
                    </td>
                    <td className="py-3.5 px-4 text-on-surface-variant whitespace-nowrap">
                      {item.region}
                    </td>
                    <td
                      className={`py-3.5 px-4 font-semibold whitespace-nowrap ${getRiskTextClass(
                        item.priorityRisk
                      )}`}
                    >
                      {item.priorityRisk}
                    </td>
                    <td
                      className={`py-3.5 px-4 font-semibold whitespace-nowrap ${getStatusTextClass(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[12px] text-on-surface-variant whitespace-nowrap text-right tabular-nums">
                      {item.updatedAt}
                    </td>
                    <td
                      className="py-3.5 px-4 whitespace-nowrap text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectCase(item.id)}
                          aria-label={`Inspect ${item.subjectLabel}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-outline bg-surface text-[12px] font-semibold text-on-surface hover:border-cyan-accent/60 hover:text-cyan-accent transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Inspect</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onExportCase(item)}
                          aria-label={`Export ${item.id} as JSON`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded border border-outline bg-surface text-on-surface-variant hover:text-cyan-accent hover:border-cyan-accent/60 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
