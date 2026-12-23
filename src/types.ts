export type ServiceId =
  | 'background-check'
  | 'scam-investigation'
  | 'identity-verification'
  | 'social-media'
  | 'digital-footprint';

export interface ServiceItem {
  id: ServiceId;
  title: string;
  shortDescription: string;
  lawfulScope: string;
  typicalPublicSources: string[];
  deliverableFormat: string;
  clientInputs: string[];
  limitationsNote: string;
  iconName:
    | 'person_search'
    | 'gpp_maybe'
    | 'badge'
    | 'alternate_email'
    | 'fingerprint';
  nodePosition: { cx: number; cy: number };
}

export interface ProcessStep {
  stepNumber: string;
  title: string;
  description: string;
  iconName: 'assignment' | 'travel_explore' | 'fact_check' | 'description';
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export type ContactPlatformId = 'fiverr' | 'upwork' | 'linktree';

export interface ExternalPlatform {
  id: ContactPlatformId;
  label: string;
  url: string;
  description: string;
}

export type CaseStatus =
  | 'New'
  | 'Active'
  | 'Waiting'
  | 'Review'
  | 'Completed'
  | 'Archived';

export type CaseRisk = 'Low' | 'Medium' | 'High' | 'Critical';
export type CasePriority = 'Low' | 'Normal' | 'High' | 'Urgent';

export type EvidenceSourceType =
  | 'Public Registry'
  | 'WHOIS / DNS'
  | 'Social Profile'
  | 'Archived Snapshot'
  | 'Court / Regulatory Docket'
  | 'Media / Document'
  | 'Other';

export type EvidenceReliability =
  | 'Primary / Official'
  | 'Corroborated'
  | 'Secondary / Unverified';

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

export interface EvidenceItem {
  id: string;
  title: string;
  sourceUrl: string;
  sourceType: EvidenceSourceType;
  dateObserved: string;
  hash: string;
  reliability: EvidenceReliability;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CaseNote {
  id: string;
  text: string;
  timestamp: string;
}

export type ActivityCategory =
  | 'case'
  | 'status'
  | 'checklist'
  | 'evidence'
  | 'note';

export interface ActivityEvent {
  id: string;
  category: ActivityCategory;
  message: string;
  timestamp: string;
}

export interface InvestigationCase {
  id: string;
  title: string;
  clientRef: string;
  category: ServiceId;
  categoryLabel: string;
  status: CaseStatus;
  risk: CaseRisk;
  priority: CasePriority;
  region: string;
  summary: string;
  dueDate: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  checklist: ChecklistItem[];
  evidence: EvidenceItem[];
  notes: CaseNote[];
  activity: ActivityEvent[];
}

export type DashboardSection =
  | 'overview'
  | 'cases'
  | 'evidence'
  | 'timeline'
  | 'deadlines'
  | 'reports';

export type CaseSortOption =
  | 'newest'
  | 'oldest'
  | 'dueDate'
  | 'priority'
  | 'risk'
  | 'title';

export interface WorkspaceBackupPayload {
  schemaVersion: number;
  exportedAt: string;
  workspaceName: string;
  cases: InvestigationCase[];
}
