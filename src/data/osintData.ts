import type {
  ExternalPlatform,
  FaqItem,
  ProcessStep,
  ServiceItem,
} from '../types';

export const EXTERNAL_PLATFORMS: ExternalPlatform[] = [
  {
    id: 'fiverr',
    label: 'Fiverr',
    url: 'https://www.fiverr.com/chanchaldas71/',
    description: 'Start a scoped inquiry or order through Fiverr.',
  },
  {
    id: 'upwork',
    label: 'Upwork',
    url: 'https://www.upwork.com/freelancers/~01a2f46c9bbaeb18e8',
    description: 'Connect on Upwork for consultations or milestone engagements.',
  },
  {
    id: 'linktree',
    label: 'Linktree',
    url: 'https://linktr.ee/abhijitdasofficial',
    description: 'Access verified official links and profiles.',
  },
];

export const CORE_PRINCIPLES = [
  {
    label: 'Experience',
    value: '7+ Years',
    detail: 'Dedicated cyber security and open-source intelligence research practice.',
  },
  {
    label: 'Methodology',
    value: 'Lawful OSINT',
    detail: 'Publicly accessible, open-source records only—no unauthorized access.',
  },
  {
    label: 'Evidence Standard',
    value: 'Clear Sourcing',
    detail: 'Findings cite observable sources and explicitly state research limitations.',
  },
] as const;

export const SERVICES: ServiceItem[] = [
  {
    id: 'background-check',
    title: 'Background Check',
    shortDescription:
      'Lawful public-source research on individuals or organizations across corporate filings, open court indexes, sanctions lists, and published records.',
    lawfulScope:
      'Passive research confined strictly to publicly available records and lawful open-source databases for legitimate due diligence or personal verification purposes.',
    typicalPublicSources: [
      'Public corporate registries and official business filings',
      'Publicly indexed court dockets and regulatory notices',
      'Published sanctions and enforcement watchlists',
      'Open news archives and verifiable professional profiles',
    ],
    deliverableFormat:
      'Structured written report organizing verified public observations, direct source references, confidence context, and gaps where public records are unavailable.',
    clientInputs: [
      'Subject name or organization name',
      'Country or jurisdiction context (if known)',
      'Lawful purpose and specific verification questions',
    ],
    limitationsNote:
      'Public records vary by jurisdiction and may be incomplete, delayed, or inaccessible behind private paywalls. Findings must be independently verified before legal or hiring decisions.',
    iconName: 'person_search',
    nodePosition: { cx: 112, cy: 96 },
  },
  {
    id: 'scam-investigation',
    title: 'Scam Investigation',
    shortDescription:
      'Open-source examination of suspected online scams, fraudulent domains, or impersonation schemes to document observable infrastructure and public links.',
    lawfulScope:
      'Non-intrusive, passive technical and open-source tracing of publicly exposed domain records, published notices, and user-provided scam artifacts.',
    typicalPublicSources: [
      'Public WHOIS / RDAP registration data and DNS records',
      'Certificate transparency logs and archived web snapshots',
      'Public regulator warning lists and scam reporting indexes',
      'Cross-referenced public aliases, handles, or contact strings',
    ],
    deliverableFormat:
      'Evidence-linked investigation summary documenting observed technical artifacts, timeline notes, source links, and clear limits on attribution.',
    clientInputs: [
      'Suspected website URLs, domains, or public handles',
      'Relevant context or timeline of the interaction',
      'Any non-sensitive public identifiers shared by the counterparty',
    ],
    limitationsNote:
      'Privacy-shielded registrations, offshore hosting, or deleted pages can prevent definitive operator attribution. Research supports documentation and does not recover funds or replace law enforcement.',
    iconName: 'gpp_maybe',
    nodePosition: { cx: 292, cy: 92 },
  },
  {
    id: 'identity-verification',
    title: 'Identity Verification',
    shortDescription:
      'Cross-reference publicly visible online personas, business claims, and digital history to help assess whether an online identity is consistent.',
    lawfulScope:
      'Passive corroboration of publicly accessible profiles, business credentials, and historical web footprints without deceptive engagement or pretexting.',
    typicalPublicSources: [
      'Public social and professional profile histories',
      'Official public licensing or business directory listings',
      'Domain ownership history and corporate website metadata',
      'Reverse lookup of publicly posted imagery or bios',
    ],
    deliverableFormat:
      'Verification memo comparing claimed details against observable public records, highlighting corroborating points, discrepancies, and unverified areas.',
    clientInputs: [
      'Claimed name, title, or organization',
      'Public profile URLs, website, or handle to review',
      'Specific claims you want checked against public sources',
    ],
    limitationsNote:
      'Absence of public records does not prove falsity, and authentic-looking public profiles can still be compromised or spoofed. Use findings as one input alongside formal KYC.',
    iconName: 'badge',
    nodePosition: { cx: 200, cy: 150 },
  },
  {
    id: 'social-media',
    title: 'Social Media Investigation',
    shortDescription:
      'Publicly visible social platform and username research to review linked handles, archived public posts, and observable network overlap.',
    lawfulScope:
      'Analysis strictly limited to publicly accessible posts, handles, and archived pages—no private-account bypassing, scraping behind logins, or impersonation.',
    typicalPublicSources: [
      'Publicly indexed social profiles and username reuse',
      'Archived web snapshots (e.g., public cache and archive pages)',
      'Publicly visible bio links, media timestamps, and cross-mentions',
      'Public developer, forum, or community profile pages',
    ],
    deliverableFormat:
      'Annotated link and observation report listing discovered public profiles, source URLs, capture dates, and clear notes on match confidence.',
    clientInputs: [
      'Exact username(s), handle(s), or public profile links',
      'Relevant platforms or timeframe of interest',
      'Confirmation of legitimate research purpose',
    ],
    limitationsNote:
      'Common usernames can belong to unrelated individuals, and private or deleted content cannot be accessed. Matching handles alone do not establish identity without corroboration.',
    iconName: 'alternate_email',
    nodePosition: { cx: 120, cy: 204 },
  },
  {
    id: 'digital-footprint',
    title: 'Digital Footprint Audit',
    shortDescription:
      'Review what personal or organizational information is publicly exposed across search indexes, public directories, and open technical metadata.',
    lawfulScope:
      'Authorized, passive external visibility review for individuals or organizations seeking to understand and reduce their public exposure.',
    typicalPublicSources: [
      'Search engine indexes and public people-directory listings',
      'Publicly indexed documents and open file metadata',
      'Public domain, DNS, and subdomain exposure records',
      'Publicly reported breach notification indexes (non-intrusive)',
    ],
    deliverableFormat:
      'Exposure inventory categorized by visibility type, direct source references, and practical general steps for review or opt-out.',
    clientInputs: [
      'Your name, organization, or authorized domain(s)',
      'Consent confirmation for auditing the target footprint',
      'Specific exposure concerns (directories, documents, domains)',
    ],
    limitationsNote:
      'Search indexes update continuously and third-party aggregators may re-index public records over time. An audit reflects observable public exposure at the time of review.',
    iconName: 'fingerprint',
    nodePosition: { cx: 286, cy: 204 },
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    stepNumber: '01',
    title: 'Intake & Lawful-Purpose Check',
    description:
      'Review your objective, starting identifiers, and confirm the request relies strictly on lawful, legitimate-purpose open-source research.',
    iconName: 'assignment',
  },
  {
    stepNumber: '02',
    title: 'Public-Source Collection',
    description:
      'Gather observable data passively from publicly accessible registries, technical records, archives, and open platforms.',
    iconName: 'travel_explore',
  },
  {
    stepNumber: '03',
    title: 'Cross-Checking',
    description:
      'Compare records across independent public sources to separate verified overlaps from ambiguous or coincidental matches.',
    iconName: 'fact_check',
  },
  {
    stepNumber: '04',
    title: 'Evidence-Linked Report',
    description:
      'Deliver a clear written report citing observed sources, contextual notes, and explicit limitations where information is unavailable.',
    iconName: 'description',
  },
];

export const ETHICS_PRINCIPLES = [
  {
    title: 'Public Sources Only',
    description:
      'All research uses publicly accessible records and open-source methods—never private databases or restricted systems.',
  },
  {
    title: 'Legitimate Purpose & Consent',
    description:
      'Engagements require a lawful purpose, and authorization or consent where applicable (such as personal or organizational footprint audits).',
  },
  {
    title: 'Strict Non-Intrusion',
    description:
      'No hacking, credential abuse, impersonation, pretexting, unauthorized access, private-data doxxing, or harassment.',
  },
  {
    title: 'Clear Limitations',
    description:
      'Open-source findings can be incomplete or outdated and must be independently verified before legal, financial, or personal decisions.',
  },
] as const;

export const FAQS: FaqItem[] = [
  {
    id: 'faq-provide',
    question: 'What information should I prepare before reaching out?',
    answer:
      'Prepare a clear objective along with the specific public identifiers you want reviewed—such as a name, company name, website URL, domain, or public social media handle—plus any relevant region or context.',
  },
  {
    id: 'faq-sources',
    question: 'What sources are used, and what is out of scope?',
    answer:
      'Only lawful, publicly accessible sources are used, including public registries, open DNS/WHOIS records, search indexes, and public profiles. Hacking, bypassing private accounts, impersonation, doxxing, and harassment are strictly excluded.',
  },
  {
    id: 'faq-limits',
    question: 'Can OSINT guarantee complete answers or specific outcomes?',
    answer:
      'No. Public-source intelligence depends on what is lawfully observable at the time of research. Reports document verified sources as well as gaps and limitations, and findings should be verified before critical decisions.',
  },
  {
    id: 'faq-contact',
    question: 'How do I initiate an inquiry or share a brief?',
    answer:
      'Use the local brief builder on this site to draft and copy or download your summary, then continue directly through Abhijit Das’s official Fiverr, Upwork, or Linktree profiles.',
  },
];

export const WORKSPACE_REGIONS = [
  'Global / Multi-Region',
  'North America',
  'Europe & UK',
  'Asia-Pacific',
  'Middle East & Africa',
  'Latin America',
] as const;
