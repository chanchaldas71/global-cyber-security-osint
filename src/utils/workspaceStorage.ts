import { SERVICES } from '../data/osintData';
import type {
  ActivityEvent,
  CaseNote,
  CasePriority,
  CaseRisk,
  CaseStatus,
  ChecklistItem,
  EvidenceItem,
  EvidenceReliability,
  EvidenceSourceType,
  InvestigationCase,
  ServiceId,
  WorkspaceBackupPayload,
} from '../types';

export const WORKSPACE_STORAGE_KEY = 'abhijit_investigation_dashboard_v3';
const LEGACY_STORAGE_KEY = 'abhijit_osint_workspace_v2';

export const CASE_STATUSES: CaseStatus[] = [
  'New',
  'Active',
  'Waiting',
  'Review',
  'Completed',
  'Archived',
];

export const CASE_RISKS: CaseRisk[] = ['Low', 'Medium', 'High', 'Critical'];
export const CASE_PRIORITIES: CasePriority[] = ['Low', 'Normal', 'High', 'Urgent'];

export const EVIDENCE_SOURCE_TYPES: EvidenceSourceType[] = [
  'Public Registry',
  'WHOIS / DNS',
  'Social Profile',
  'Archived Snapshot',
  'Court / Regulatory Docket',
  'Media / Document',
  'Other',
];

export const EVIDENCE_RELIABILITIES: EvidenceReliability[] = [
  'Primary / Official',
  'Corroborated',
  'Secondary / Unverified',
];

export function nowIsoTimestamp(): string {
  return new Date().toISOString();
}

export function todayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatShortDate(isoOrDate: string): string {
  if (!isoOrDate) return '—';
  return isoOrDate.slice(0, 10);
}

export function formatReadableTimestamp(iso: string): string {
  if (!iso) return '—';
  if (iso.includes('UTC')) return iso;
  if (iso.length === 10) return iso;
  return iso.replace('T', ' ').slice(0, 16) + ' UTC';
}

export function validateHttpUrl(value: string): { valid: boolean; normalized: string } {
  const trimmed = value.trim();
  if (!trimmed) return { valid: true, normalized: '' };
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return { valid: true, normalized: parsed.toString() };
    }
    return { valid: false, normalized: trimmed };
  } catch {
    return { valid: false, normalized: trimmed };
  }
}

export type DeadlineState = 'none' | 'completed' | 'overdue' | 'due-soon' | 'upcoming';

export interface DeadlineInfo {
  state: DeadlineState;
  label: string;
  daysDelta: number | null;
}

export function getDeadlineInfo(dueDate: string, status: CaseStatus): DeadlineInfo {
  if (!dueDate) {
    return { state: 'none', label: 'No deadline set', daysDelta: null };
  }
  if (status === 'Completed' || status === 'Archived') {
    return { state: 'completed', label: `Closed (${dueDate})`, daysDelta: null };
  }

  const todayStr = todayDateString();
  const todayMs = Date.parse(`${todayStr}T00:00:00Z`);
  const dueMs = Date.parse(`${dueDate.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(dueMs)) {
    return { state: 'none', label: 'Invalid date', daysDelta: null };
  }

  const diffDays = Math.round((dueMs - todayMs) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      state: 'overdue',
      label: `Overdue by ${overdueDays}d`,
      daysDelta: diffDays,
    };
  }
  if (diffDays === 0) {
    return { state: 'due-soon', label: 'Due today', daysDelta: 0 };
  }
  if (diffDays <= 7) {
    return { state: 'due-soon', label: `Due in ${diffDays}d`, daysDelta: diffDays };
  }
  return { state: 'upcoming', label: `Due ${dueDate}`, daysDelta: diffDays };
}

function mapLegacyStatus(raw: unknown): CaseStatus {
  if (raw === 'New' || raw === 'Active' || raw === 'Waiting' || raw === 'Review' || raw === 'Completed' || raw === 'Archived') {
    return raw;
  }
  if (raw === 'In Review') return 'Review';
  return 'Active';
}

function mapLegacyRisk(raw: unknown): CaseRisk {
  if (raw === 'Low' || raw === 'Medium' || raw === 'High' || raw === 'Critical') {
    return raw;
  }
  if (raw === 'Moderate') return 'Medium';
  return 'Medium';
}

function mapLegacyPriority(raw: unknown, riskFallback: CaseRisk): CasePriority {
  if (raw === 'Low' || raw === 'Normal' || raw === 'High' || raw === 'Urgent') {
    return raw;
  }
  if (riskFallback === 'Critical') return 'Urgent';
  if (riskFallback === 'High') return 'High';
  return 'Normal';
}

function resolveServiceCategory(rawCategory: unknown): { id: ServiceId; label: string } {
  const found = SERVICES.find((s) => s.id === rawCategory);
  if (found) return { id: found.id, label: found.title };
  return { id: SERVICES[0].id, label: SERVICES[0].title };
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function normalizeCaseRecord(raw: unknown): InvestigationCase | null {
  if (!isObjectRecord(raw)) return null;

  const titleCandidate =
    typeof raw.title === 'string' && raw.title.trim()
      ? raw.title.trim()
      : typeof raw.subjectLabel === 'string' && raw.subjectLabel.trim()
      ? raw.subjectLabel.trim()
      : '';
  if (!titleCandidate) return null;

  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : `CASE-${todayDateString().replace(/-/g, '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  const categoryInfo = resolveServiceCategory(raw.category ?? raw.serviceId);
  const status = mapLegacyStatus(raw.status);
  const risk = mapLegacyRisk(raw.risk ?? raw.priorityRisk);
  const priority = mapLegacyPriority(raw.priority, risk);

  const createdAt =
    typeof raw.createdAt === 'string' && raw.createdAt.trim()
      ? raw.createdAt.trim()
      : nowIsoTimestamp();
  const updatedAt =
    typeof raw.updatedAt === 'string' && raw.updatedAt.trim()
      ? raw.updatedAt.trim()
      : createdAt;

  const summaryCandidate =
    typeof raw.summary === 'string'
      ? raw.summary
      : typeof raw.objective === 'string'
      ? raw.objective
      : '';

  const clientRef =
    typeof raw.clientRef === 'string'
      ? raw.clientRef
      : typeof raw.identifier === 'string'
      ? raw.identifier
      : '';

  const rawTags = Array.isArray(raw.tags)
    ? raw.tags.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).map((t) => t.trim())
    : [];

  // Migrate checklist from either `checklist` or legacy `findings`
  let checklist: ChecklistItem[] = [];
  if (Array.isArray(raw.checklist)) {
    checklist = raw.checklist
      .filter(isObjectRecord)
      .map((item) => ({
        id: typeof item.id === 'string' ? item.id : `chk-${Math.random().toString(36).slice(2, 8)}`,
        text: typeof item.text === 'string' ? item.text : String(item.title ?? 'Task'),
        completed: Boolean(item.completed),
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : createdAt,
      }))
      .filter((item) => item.text.trim().length > 0);
  } else if (Array.isArray(raw.findings)) {
    checklist = raw.findings
      .filter(isObjectRecord)
      .map((item) => ({
        id: typeof item.id === 'string' ? item.id : `chk-${Math.random().toString(36).slice(2, 8)}`,
        text:
          typeof item.title === 'string'
            ? item.summary
              ? `${item.title} — ${String(item.summary)}`
              : item.title
            : 'Checklist item',
        completed: Boolean(item.verified),
        createdAt: typeof item.timestamp === 'string' ? item.timestamp : createdAt,
      }));
  }

  // Evidence items
  const evidence: EvidenceItem[] = Array.isArray(raw.evidence)
    ? raw.evidence
        .filter(isObjectRecord)
        .map((ev) => ({
          id: typeof ev.id === 'string' ? ev.id : `ev-${Math.random().toString(36).slice(2, 8)}`,
          title: typeof ev.title === 'string' ? ev.title : 'Evidence entry',
          sourceUrl: typeof ev.sourceUrl === 'string' ? ev.sourceUrl : '',
          sourceType: EVIDENCE_SOURCE_TYPES.includes(ev.sourceType as EvidenceSourceType)
            ? (ev.sourceType as EvidenceSourceType)
            : 'Other',
          dateObserved:
            typeof ev.dateObserved === 'string' && ev.dateObserved
              ? ev.dateObserved
              : todayDateString(),
          hash: typeof ev.hash === 'string' ? ev.hash : '',
          reliability: EVIDENCE_RELIABILITIES.includes(ev.reliability as EvidenceReliability)
            ? (ev.reliability as EvidenceReliability)
            : 'Corroborated',
          notes: typeof ev.notes === 'string' ? ev.notes : '',
          createdAt: typeof ev.createdAt === 'string' ? ev.createdAt : createdAt,
          updatedAt: typeof ev.updatedAt === 'string' ? ev.updatedAt : updatedAt,
        }))
        .filter((ev) => ev.title.trim().length > 0)
    : [];

  // Notes
  const notes: CaseNote[] = Array.isArray(raw.notes)
    ? raw.notes
        .filter(isObjectRecord)
        .map((n) => ({
          id: typeof n.id === 'string' ? n.id : `note-${Math.random().toString(36).slice(2, 8)}`,
          text: typeof n.text === 'string' ? n.text : '',
          timestamp: typeof n.timestamp === 'string' ? n.timestamp : createdAt,
        }))
        .filter((n) => n.text.trim().length > 0)
    : [];

  // Activity timeline
  const activity: ActivityEvent[] = Array.isArray(raw.activity)
    ? raw.activity
        .filter(isObjectRecord)
        .map((a) => ({
          id: typeof a.id === 'string' ? a.id : `act-${Math.random().toString(36).slice(2, 8)}`,
          category:
            a.category === 'case' ||
            a.category === 'status' ||
            a.category === 'checklist' ||
            a.category === 'evidence' ||
            a.category === 'note'
              ? a.category
              : 'case',
          message: typeof a.message === 'string' ? a.message : 'Record updated',
          timestamp: typeof a.timestamp === 'string' ? a.timestamp : createdAt,
        }))
    : [
        {
          id: `act-migrated-${Date.now()}`,
          category: 'case',
          message: 'Case record loaded into workspace',
          timestamp: createdAt,
        },
      ];

  return {
    id,
    title: titleCandidate,
    clientRef,
    category: categoryInfo.id,
    categoryLabel: categoryInfo.label,
    status,
    risk,
    priority,
    region: typeof raw.region === 'string' && raw.region.trim() ? raw.region.trim() : 'Unspecified',
    summary: summaryCandidate,
    dueDate: typeof raw.dueDate === 'string' ? raw.dueDate.slice(0, 10) : '',
    tags: rawTags,
    createdAt,
    updatedAt,
    checklist,
    evidence,
    notes,
    activity,
  };
}

export interface LoadStorageResult {
  cases: InvestigationCase[];
  storageWarning: string | null;
}

export function loadWorkspaceFromStorage(): LoadStorageResult {
  try {
    const rawV3 = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (rawV3) {
      const parsed = JSON.parse(rawV3);
      const list = Array.isArray(parsed)
        ? parsed
        : isObjectRecord(parsed) && Array.isArray(parsed.cases)
        ? parsed.cases
        : null;
      if (!list) {
        return {
          cases: [],
          storageWarning:
            'Stored local workspace data was unreadable and has been reset to an empty state.',
        };
      }
      const normalized = list
        .map(normalizeCaseRecord)
        .filter((item): item is InvestigationCase => item !== null);
      return { cases: normalized, storageWarning: null };
    }

    // Migrate legacy v2 records if present
    const rawLegacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (rawLegacy) {
      const parsedLegacy = JSON.parse(rawLegacy);
      if (Array.isArray(parsedLegacy) && parsedLegacy.length > 0) {
        const migrated = parsedLegacy
          .map(normalizeCaseRecord)
          .filter((item): item is InvestigationCase => item !== null);
        if (migrated.length > 0) {
          saveWorkspaceToStorage(migrated);
          return { cases: migrated, storageWarning: null };
        }
      }
    }

    return { cases: [], storageWarning: null };
  } catch {
    return {
      cases: [],
      storageWarning:
        'Corrupted localStorage data was detected. Workspace started safely with an empty list.',
    };
  }
}

export function saveWorkspaceToStorage(cases: InvestigationCase[]): void {
  try {
    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(cases));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearWorkspaceStorage(): void {
  try {
    window.localStorage.removeItem(WORKSPACE_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function buildWorkspaceBackup(cases: InvestigationCase[]): WorkspaceBackupPayload {
  return {
    schemaVersion: 3,
    exportedAt: nowIsoTimestamp(),
    workspaceName: 'ABHIJIT INVESTIGATION DASHBOARD',
    cases,
  };
}

export function parseImportedWorkspaceJson(rawText: string): {
  cases: InvestigationCase[] | null;
  error: string | null;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { cases: null, error: 'Invalid JSON syntax. Please select a valid .json export file.' };
  }

  let candidateArray: unknown[] | null = null;
  if (Array.isArray(parsed)) {
    candidateArray = parsed;
  } else if (isObjectRecord(parsed) && Array.isArray(parsed.cases)) {
    candidateArray = parsed.cases;
  } else if (isObjectRecord(parsed) && (typeof parsed.title === 'string' || typeof parsed.subjectLabel === 'string')) {
    candidateArray = [parsed];
  }

  if (!candidateArray) {
    return {
      cases: null,
      error: 'Unrecognized backup format. Expected a workspace JSON export or array of case records.',
    };
  }

  const normalized = candidateArray
    .map(normalizeCaseRecord)
    .filter((item): item is InvestigationCase => item !== null);

  if (candidateArray.length > 0 && normalized.length === 0) {
    return {
      cases: null,
      error: 'No valid case records with a title were found in the selected JSON file.',
    };
  }

  return { cases: normalized, error: null };
}
