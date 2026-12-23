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

export type CaseStatus = 'Active' | 'In Review' | 'Completed' | 'Archived';
export type CasePriorityRisk = 'Low' | 'Moderate' | 'High' | 'Critical';

export interface CaseFinding {
  id: string;
  title: string;
  sourceRef: string;
  summary: string;
  verified: boolean;
  timestamp: string;
}

export interface CaseNote {
  id: string;
  text: string;
  timestamp: string;
}

export interface InvestigationCase {
  id: string;
  subjectLabel: string;
  identifier: string;
  serviceId: ServiceId;
  serviceLabel: string;
  region: string;
  status: CaseStatus;
  priorityRisk: CasePriorityRisk;
  objective: string;
  initialNotes: string;
  createdAt: string;
  updatedAt: string;
  findings: CaseFinding[];
  notes: CaseNote[];
}
