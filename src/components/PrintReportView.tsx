import type { InvestigationCase } from '../types';
import { formatReadableTimestamp, formatShortDate, getDeadlineInfo } from '../utils/workspaceStorage';

interface PrintReportViewProps {
  mode: 'overview' | 'case';
  cases: InvestigationCase[];
  selectedCase: InvestigationCase | null;
}

export function PrintReportView({ mode, cases, selectedCase }: PrintReportViewProps) {
  const activeCount = cases.filter(
    (c) => c.status !== 'Completed' && c.status !== 'Archived'
  ).length;
  const completedCount = cases.filter((c) => c.status === 'Completed').length;
  const evidenceCount = cases.reduce((acc, c) => acc + c.evidence.length, 0);

  if (mode === 'case' && selectedCase) {
    const deadline = getDeadlineInfo(selectedCase.dueDate, selectedCase.status);
    const doneTasks = selectedCase.checklist.filter((c) => c.completed).length;

    return (
      <div className="hidden print-only bg-white text-slate-900 p-2 font-sans">
        <header className="border-b-2 border-slate-900 pb-4 mb-6">
          <p className="text-xs font-mono uppercase tracking-wider text-slate-600">
            ABHIJIT INVESTIGATION DASHBOARD · LOCAL WORKSPACE CASE REPORT
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">{selectedCase.title}</h1>
          <p className="text-xs font-mono text-slate-600 mt-1">
            ID: {selectedCase.id} | Category: {selectedCase.categoryLabel} | Region:{' '}
            {selectedCase.region}
            {selectedCase.clientRef ? ` | Ref: ${selectedCase.clientRef}` : ''}
          </p>
          <p className="text-xs text-slate-600 mt-1">
            Status: <strong>{selectedCase.status}</strong> | Risk:{' '}
            <strong>{selectedCase.risk}</strong> | Priority:{' '}
            <strong>{selectedCase.priority}</strong> | Deadline: <strong>{deadline.label}</strong>{' '}
            | Printed: {new Date().toISOString().slice(0, 10)}
          </p>
        </header>

        <section className="mb-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-800 border-b border-slate-300 pb-1 mb-2">
            Summary &amp; Research Scope
          </h2>
          <p className="text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
            {selectedCase.summary}
          </p>
          {selectedCase.tags.length > 0 && (
            <p className="text-xs font-mono text-slate-600 mt-2">
              Tags: {selectedCase.tags.join(', ')}
            </p>
          )}
        </section>

        <section className="mb-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-800 border-b border-slate-300 pb-1 mb-2">
            Checklist ({doneTasks}/{selectedCase.checklist.length} completed)
          </h2>
          {selectedCase.checklist.length === 0 ? (
            <p className="text-xs text-slate-600">No checklist tasks recorded.</p>
          ) : (
            <ul className="space-y-1 text-sm">
              {selectedCase.checklist.map((item) => (
                <li key={item.id}>
                  [{item.completed ? 'x' : ' '}] {item.text}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mb-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-800 border-b border-slate-300 pb-1 mb-2">
            Evidence &amp; Public-Source Log ({selectedCase.evidence.length})
          </h2>
          {selectedCase.evidence.length === 0 ? (
            <p className="text-xs text-slate-600">No evidence entries recorded.</p>
          ) : (
            <div className="space-y-3">
              {selectedCase.evidence.map((ev, index) => (
                <div key={ev.id} className="border border-slate-300 rounded p-3 text-xs">
                  <p className="font-bold text-slate-900 text-sm">
                    {index + 1}. {ev.title}
                  </p>
                  <p className="text-slate-700 mt-0.5">
                    Type: {ev.sourceType} | Reliability: {ev.reliability} | Date Observed:{' '}
                    {ev.dateObserved}
                  </p>
                  {ev.sourceUrl && (
                    <p className="font-mono text-slate-700 break-all mt-0.5">
                      URL: {ev.sourceUrl}
                    </p>
                  )}
                  {ev.hash && (
                    <p className="font-mono text-slate-700 break-all mt-0.5">Hash: {ev.hash}</p>
                  )}
                  {ev.notes && <p className="text-slate-800 mt-1">{ev.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mb-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-800 border-b border-slate-300 pb-1 mb-2">
            Analyst Notes ({selectedCase.notes.length})
          </h2>
          {selectedCase.notes.length === 0 ? (
            <p className="text-xs text-slate-600">No notes recorded.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {selectedCase.notes.map((n) => (
                <li key={n.id} className="border-l-2 border-slate-400 pl-2">
                  <p className="text-slate-900 text-sm">{n.text}</p>
                  <p className="font-mono text-slate-600">{formatReadableTimestamp(n.timestamp)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="border-t border-slate-300 pt-3 text-[10px] text-slate-600">
          Generated from local browser storage in ABHIJIT INVESTIGATION DASHBOARD. Findings from
          public sources may be incomplete and must be independently verified before decisions.
        </footer>
      </div>
    );
  }

  return (
    <div className="hidden print-only bg-white text-slate-900 p-2 font-sans">
      <header className="border-b-2 border-slate-900 pb-4 mb-6">
        <p className="text-xs font-mono uppercase tracking-wider text-slate-600">
          ABHIJIT INVESTIGATION DASHBOARD · LOCAL WORKSPACE OVERVIEW REPORT
        </p>
        <h1 className="text-2xl font-bold text-slate-900 mt-1">Local Workspace Summary</h1>
        <p className="text-xs text-slate-600 mt-1">
          Printed: {new Date().toISOString().slice(0, 10)} | Total Local Cases: {cases.length} |
          Open/Active: {activeCount} | Completed: {completedCount} | Evidence Entries:{' '}
          {evidenceCount}
        </p>
      </header>

      {cases.length === 0 ? (
        <p className="text-sm text-slate-700">No local cases recorded in this browser.</p>
      ) : (
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b-2 border-slate-800">
              <th className="py-2 pr-2">ID</th>
              <th className="py-2 pr-2">Title</th>
              <th className="py-2 pr-2">Category</th>
              <th className="py-2 pr-2">Status</th>
              <th className="py-2 pr-2">Risk</th>
              <th className="py-2 pr-2">Due Date</th>
              <th className="py-2">Updated</th>
            </tr>
          </thead>
          <tbody>
            {cases.map((c) => (
              <tr key={c.id} className="border-b border-slate-300">
                <td className="py-2 pr-2 font-mono">{c.id}</td>
                <td className="py-2 pr-2 font-semibold">{c.title}</td>
                <td className="py-2 pr-2">{c.categoryLabel}</td>
                <td className="py-2 pr-2">{c.status}</td>
                <td className="py-2 pr-2">{c.risk}</td>
                <td className="py-2 pr-2 font-mono">{c.dueDate || '—'}</td>
                <td className="py-2 font-mono">{formatShortDate(c.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <footer className="border-t border-slate-300 pt-3 mt-6 text-[10px] text-slate-600">
        Local-only workspace report (data stored solely in browser localStorage).
      </footer>
    </div>
  );
}
