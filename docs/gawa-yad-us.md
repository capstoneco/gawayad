# Gawa-Yad Product Backlog & User Story Specification

**Document Purpose:** Ready-to-use Agile Backlog for **Jira** (Issues/Epics) or **Trello** (Boards/Cards/Checklists)  
**Product:** Gawa-Yad (_Gawang Tapat, Gawang Bayad_) — Two-sided residential construction matching, progress tracking, and milestone payment platform  
**Target Regions (Pilot):** NCR, Central Luzon (Region III), CALABARZON (Region IV-A)

---

## 1. Board Setup & Taxonomy Guide

### Recommended Trello Board Columns (Lists)

1. **Backlog (Prioritized)**
2. **Sprint Ready (Refined)**
3. **In Progress**
4. **QA / Prototype Testing**
5. **Done / Verified**

### Recommended Labels / Tags

- **Platform:** `Web`, `Mobile`, `Web & Mobile`
- **Persona:** `Homeowner`, `Contractor`, `Inspection Engineer`, `Operations Admin`
- **Epic:** `EPIC-1: Trust & Discovery`, `EPIC-2: Scoping & Contracts`, `EPIC-3: Field Tracking & QA`, `EPIC-4: Escrow & Payments`, `EPIC-5: Post-Project Trust`
- **Priority:** `P0 - Critical (MVP)`, `P1 - High`, `P2 - Medium`

---

## 2. Detailed User Stories (Jira / Trello Card Format)

---

### EPIC 1: Contractor Onboarding, Vetting & Discovery

_Goal: Eliminate homeowner uncertainty by ensuring 100% of listed contractors are vetted and comparable._

#### **[US-101] Contractor Business Profile & Credential Upload**

- **Issue Type:** Story | **Platform:** `Web` | **Persona:** `Contractor` | **Priority:** `P0 - Critical (MVP)` | **Story Points:** 5
- **User Story:**  
  As a small-to-medium residential contractor, I want to create a business profile and upload my PCAB license, business permits, and past project portfolio on the web portal, so that I can get verified and attract new homeowners.
- **Acceptance Criteria (Checklist):**
  - [ ] Registration form captures business name, contact info, years of operation, and service areas (NCR, Central Luzon, CALABARZON).
  - [ ] Supports multi-file upload (PDF, JPG, PNG) for PCAB license, DTI/SEC registration, and valid government ID.
  - [ ] Portfolio builder allows uploading project photos with descriptions, locations, and approximate build values.
  - [ ] Profile defaults to `Pending Verification` status and is hidden from public search until approved.

#### **[US-102] Admin Contractor Verification & Badging Workflow**

- **Issue Type:** Story | **Platform:** `Web` | **Persona:** `Operations Admin` | **Priority:** `P0 - Critical (MVP)` | **Story Points:** 5
- **User Story:**  
  As a Gawa-Yad Operations Admin, I want to review submitted contractor credentials and run due diligence checks via an admin dashboard, so that only trustworthy builders receive a "Verified" badge.
- **Acceptance Criteria (Checklist):**
  - [ ] Admin queue displays all contractors in `Pending Verification` status sorted by submission date.
  - [ ] Inline document viewer lets admins inspect uploaded PCAB/DTI files without downloading.
  - [ ] Admin can trigger three actions: **Approve (Grant Verified Badge)**, **Request Revision (with notes)**, or **Reject**.
  - [ ] Automated email notification informs the contractor of their verification status change.

#### **[US-103] Mobile Contractor Search & Filtering**

- **Issue Type:** Story | **Platform:** `Mobile` | **Persona:** `Homeowner` | **Priority:** `P0 - Critical (MVP)` | **Story Points:** 5
- **User Story:**  
  As a homeowner, I want to search and filter verified contractors by location, star rating, and project category on my phone, so that I can quickly discover reliable builders near my lot.
- **Acceptance Criteria (Checklist):**
  - [ ] Supports keyword search and filters for Category (`All`, `Residential`, `Commercial`), Region, and Minimum Rating.
  - [ ] Includes toggle between List View and Interactive Map View showing contractor service pins.
  - [ ] Contractor cards display Verified badge, star rating, review count, and primary thumbnail.
  - [ ] Tapping a card opens the full contractor profile with tabs: `Profile`, `Portfolio`, `Reviews`, and `Projects`.

#### **[US-104] Side-by-Side Contractor Comparison**

- **Issue Type:** Story | **Platform:** `Web & Mobile` | **Persona:** `Homeowner` | **Priority:** `P1 - High` | **Story Points:** 3
- **User Story:**  
  As a homeowner evaluating builders, I want to compare up to three shortlisted contractors side-by-side on credentials, reviews, and past project scopes, so that I can make a confident hiring decision.
- **Acceptance Criteria (Checklist):**
  - [ ] Users can bookmark/shortlist contractors and tap **Compare Contractors** (min 2, max 3).
  - [ ] Web renders a multi-column comparison table; Mobile renders synchronized horizontal swipe cards.
  - [ ] Compares PCAB verification tier, aggregate rating, completed platform projects, and specialization.

---

### EPIC 2: Project Scoping & Milestone Setup

_Goal: Prevent mismatched expectations and scope creep by locking deliverables, timelines, and payment schedules upfront._

#### **[US-201] Digital Project Scope & Milestone Builder**

- **Issue Type:** Story | **Platform:** `Web` | **Persona:** `Contractor` | **Priority:** `P0 - Critical (MVP)` | **Story Points:** 8
- **User Story:**  
  As a contractor, I want to define the project scope, total contract price, Gantt timeline, and sequential payment milestones on the web app, so that both parties agree on deliverables before construction starts.
- **Acceptance Criteria (Checklist):**
  - [ ] Wizard guides setup across 5 steps: `Scope`, `Cost`, `Timeline`, `Contract`, `Start`.
  - [ ] Allows breaking total contract cost (e.g., ₱500,000 – ₱2,950,000+) into sequential phases (Site Prep, Foundation, Structure, Roofing, Finishing, Turnover).
  - [ ] Validation ensures milestone peso allocations equal exactly 100% of the total contract cost.
  - [ ] System transparently displays the 5% success-based platform fee deduction per milestone to the contractor.

#### **[US-202] Homeowner Scope Review & Digital Sign-Off**

- **Issue Type:** Story | **Platform:** `Web & Mobile` | **Persona:** `Homeowner` | **Priority:** `P0 - Critical (MVP)` | **Story Points:** 5
- **User Story:**  
  As a homeowner, I want to review and digitally sign off on the proposed project scope, Gantt timeline, and milestone payment schedule, so that we have a shared, binding record of commitments.
- **Acceptance Criteria (Checklist):**
  - [ ] Homeowner receives push and email alerts when a contractor submits a project proposal.
  - [ ] Summary screen clearly shows Scope of Work, Total Cost, Timeline (in weeks), and per-milestone payout breakdown.
  - [ ] Digital signature / OTP confirmation locks the baseline scope and transitions project status to `Active`.
  - [ ] Post-approval scope edits require a formal Change Order approved by both parties.

---

### EPIC 3: Field Progress Tracking & Independent Inspection

_Goal: Give local and OFW homeowners real-time, verified site visibility without needing physical presence._

#### **[US-301] Mobile Site Progress Capture & Milestone Submission**

- **Issue Type:** Story | **Platform:** `Mobile` | **Persona:** `Contractor` | **Priority:** `P0 - Critical (MVP)` | **Story Points:** 5
- **User Story:**  
  As a contractor on-site, I want to capture and upload geotagged photos, videos, and accomplishment notes against an active milestone using my phone, so that I can document work progress easily.
- **Acceptance Criteria (Checklist):**
  - [ ] In-app camera embeds non-editable timestamp and GPS coordinates on site photos/videos.
  - [ ] Offline mode caches media locally on poor cellular signal and auto-syncs when connectivity returns.
  - [ ] Contractor can post routine progress updates or tap **Submit Milestone for Inspection** when a phase finishes.

#### **[US-302] Independent Engineer On-Site Inspection & Verification**

- **Issue Type:** Story | **Platform:** `Mobile` | **Persona:** `Inspection Engineer` | **Priority:** `P0 - Critical (MVP)` | **Story Points:** 8
- **User Story:**  
  As a licensed Inspection Engineer, I want to receive site inspection assignments on mobile and submit a standardized quality verification report, so that milestone completion is objectively validated before payment.
- **Acceptance Criteria (Checklist):**
  - [ ] Engineer views assigned project address, approved architectural/work scope, and contractor's submitted photos.
  - [ ] Inspection form requires on-site verification photos, structural/workmanship checklist items, and pass/fail status.
  - [ ] Submitting a `Verified / Passed` report updates milestone status to `For Homeowner Approval`.
  - [ ] Submitting `Needs Rectification` returns the milestone to the contractor with punch-list notes.

#### **[US-303] Real-Time Homeowner Progress Dashboard (OFW-Ready)**

- **Issue Type:** Story | **Platform:** `Mobile & Web` | **Persona:** `Homeowner` | **Priority:** `P0 - Critical (MVP)` | **Story Points:** 5
- **User Story:**  
  As a remote or OFW homeowner, I want to view a real-time project dashboard showing overall completion percentage, schedule dates, and verified inspection photos, so that I can monitor my home build from anywhere.
- **Acceptance Criteria (Checklist):**
  - [ ] Displays visual progress bar (e.g., `62%`), target vs. actual milestone dates, and photo gallery per phase.
  - [ ] Clearly distinguishes between `Contractor Updates` and `Engineer-Verified Reports`.
  - [ ] Push/email notifications trigger immediately upon new photo uploads or completed inspections.

---

### EPIC 4: Milestone Approval, Escrow & Payment Release

_Goal: Protect homeowners from paying for unfinished work while ensuring contractors get paid promptly upon approval._

#### **[US-401] Milestone Approval & Payment Gateway Release**

- **Issue Type:** Story | **Platform:** `Mobile & Web` | **Persona:** `Homeowner` | **Priority:** `P0 - Critical (MVP)` | **Story Points:** 8
- **User Story:**  
  As a homeowner, I want to review verified milestone reports and tap "Approve & Release Payment" using GCash, Maya, or bank transfer, so that funds are released only when work is verified.
- **Acceptance Criteria (Checklist):**
  - [ ] **Approve & Release Payment** CTA becomes active only after Inspection Engineer sign-off.
  - [ ] Integrates local Philippine payment rails (GCash, Maya, InstaPay/PESONet bank transfer).
  - [ ] Generates an immutable digital receipt with transaction reference ID, timestamp, and approved report snapshot.
  - [ ] Updates milestone status badge from `For Approval` to `Paid`.

#### **[US-402] Contractor Payout Ledger & Commission Breakdown**

- **Issue Type:** Story | **Platform:** `Web & Mobile` | **Persona:** `Contractor` | **Priority:** `P1 - High` | **Story Points:** 5
- **User Story:**  
  As a contractor, I want to track milestone payment statuses and view automated payouts (net of the 5% platform fee), so that I have predictable cash flow and clear financial records.
- **Acceptance Criteria (Checklist):**
  - [ ] Ledger displays milestone states: `Pending`, `In Review`, `For Approval`, and `Paid`.
  - [ ] Payout breakdown explicitly itemizes Gross Milestone Amount, 5% Gawa-Yad Platform Fee (all-in inspection & platform service), and Net Payout.
  - [ ] Supports CSV/PDF statement export for contractor bookkeeping and tax filing.

#### **[US-403] Operations Escrow Monitoring & Dispute Resolution Console**

- **Issue Type:** Story | **Platform:** `Web` | **Persona:** `Operations Admin` | **Priority:** `P1 - High` | **Story Points:** 5
- **User Story:**  
  As a Gawa-Yad Operations Admin, I want to monitor milestone transactions, 5% fee collections, and flagged disputes in a central web console, so that I can resolve payment bottlenecks quickly.
- **Acceptance Criteria (Checklist):**
  - [ ] Financial dashboard tracks active project GMV, collected 5% commissions, and pending disbursements.
  - [ ] Either party can click **Raise Dispute** on a milestone, freezing fund release until Ops mediation.
  - [ ] Dispute view aggregates contract scope, geotagged photos, inspection checklists, and message history.

---

### EPIC 5: Post-Project Trust & Retention

_Goal: Build a self-reinforcing trust moat through verified reviews and completed project portfolios._

#### **[US-501] Verified Post-Turnover Rating & Review**

- **Issue Type:** Story | **Platform:** `Mobile & Web` | **Persona:** `Homeowner` | **Priority:** `P2 - Medium` | **Story Points:** 3
- **User Story:**  
  As a homeowner who has approved the final Turnover milestone, I want to rate and review my contractor on workmanship, timeliness, and communication, so that future homeowners can hire with confidence.
- **Acceptance Criteria (Checklist):**
  - [ ] Review modal triggers automatically upon payment of the final `Turnover` milestone.
  - [ ] Collects 1–5 star ratings across Overall Quality, Schedule Adherence, and Communication plus written feedback.
  - [ ] Reviews are tagged `Verified Gawa-Yad Project` and recalculate the contractor's public rating.

---
