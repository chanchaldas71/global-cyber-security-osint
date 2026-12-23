# Global Cyber Security & OSINT

**Abhijit Das** — Lawful, evidence-based open-source intelligence (OSINT) and public-source research practice backed by **7+ years of experience**, delivered with clear sourcing and explicit limitations.

Repository: `chanchaldas71/global-cyber-security-osint`

---

## Overview

This repository contains the web application and interactive local prototype for **Abhijit Das | Global Cyber Security & OSINT**. It presents core open-source research capabilities, methodology, ethical boundaries, a browser-only **Local Brief Builder**, and an empty-state **Local Investigation Workspace** persisted solely in `localStorage`.

---

## Core Services

Each service is strictly confined to publicly accessible records and lawful open-source methods:

1. **Background Check** — Public corporate filings, open court indexes, published sanctions watchlists, and verifiable public records for legitimate due diligence.
2. **Scam Investigation** — Passive examination of publicly visible domain records (WHOIS/RDAP, DNS, certificate transparency), regulator notices, and user-provided artifacts.
3. **Identity Verification** — Cross-referencing publicly accessible profiles, business listings, and historical web footprints to assess consistency.
4. **Social Media Investigation** — Review of publicly visible handles, archived web snapshots, and observable public overlap without bypassing private accounts.
5. **Digital Footprint Audit** — Authorized, passive visibility review of publicly indexed directories, documents, and open domain/DNS exposure.

---

## How the Local Prototype Works

This application runs completely client-side with **no backend server, no email submission, no external analytics, and no remote data transmission**:

- **Local Brief Builder**: Validates the selected service, research objective, user-provided public identifiers/URLs, optional region, preferred contact platform, and a required lawful-purpose confirmation checkbox. On submission, it generates a copyable summary and downloadable `.txt` or `.json` file locally in the browser—never transmitting data anywhere.
- **ABHIJIT INVESTIGATION DASHBOARD (Local-Only Workspace)**: Starts with zero pre-seeded or sample cases (`Local-only workspace: data stays in this browser via localStorage`). Features sidebar views for **Overview**, **Cases** (full CRUD, duplicate, search, multi-filters, and sorting), **Evidence** (source log with validated URLs, hashes, capture dates, and reliability notes), **Timeline** (automatic activity log across cases), **Deadlines** (local date overdue/due-soon tracking without push/email claims), and **Reports / Data** (full workspace JSON export/import with merge or replace confirmation, clean Print / Save as PDF case and overview reports, and confirmed local data reset).
- **Interactive Service Focus Network**: The hero radar panel lets visitors switch between the five core services to preview their lawful scope and open full details.

---

## Ethics, Lawful Scope & Limitations

All research and tooling in this practice adhere to strict legal and ethical boundaries:

- **Public sources only**: Research relies exclusively on publicly accessible records and open-source intelligence techniques.
- **Legitimate purpose & consent**: Engagements require a lawful purpose and client authorization or consent where required (such as personal or organizational digital footprint audits).
- **Strictly out of scope**: No hacking, credential abuse, unauthorized system access, impersonation, pretexting, private-data doxxing, or harassment.
- **Limitations & verification**: Open-source findings may be incomplete, delayed, or unavailable depending on jurisdiction and public record availability. All findings must be independently verified before legal, financial, hiring, or personal decisions.

---

## Platform Profile Snapshot — December 23, 2026

> **Note:** The figures below reflect a point-in-time snapshot recorded on **December 23, 2026**. Platform statistics change over time—please check the live profiles linked below for current details.

- **Fiverr**: 153+ projects completed
- **Upwork**: 100+ projects completed; 86% Job Success Score; $10K+ earned; 108 jobs; 1,286 hours; $20/hr

---

## Contact

Direct inquiries and engagements are handled through these official profiles:

- **Fiverr**: https://www.fiverr.com/chanchaldas71/
- **Upwork**: https://www.upwork.com/freelancers/~01a2f46c9bbaeb18e8
- **Linktree**: https://linktr.ee/abhijitdasofficial

---

## Local Development

No API keys or environment variables are required to run this project locally.

### Prerequisites

- Node.js (v18+ recommended) and npm

### Commands (from `package.json`)

```bash
# Install dependencies
npm install

# Start the Vite development server on port 3000
npm run dev

# Run TypeScript type checking
npm run lint

# Build the production bundle into dist/
npm run build

# Preview the built production bundle locally
npm run preview

# Remove build output (dist/)
npm run clean
```

### Deployment (GitHub Pages)

- **Live URL**: https://chanchaldas71.github.io/global-cyber-security-osint/
- Automated deployment runs via GitHub Actions (`.github/workflows/deploy.yml`) on pushes to `main` (and manual `workflow_dispatch`), building `dist/` with Vite `base: '/global-cyber-security-osint/'`.

---

## Tech Stack

- React 19 + TypeScript
- Vite 8 + Tailwind CSS v4
- `lucide-react` icons
- Browser `localStorage` for optional local workspace persistence
