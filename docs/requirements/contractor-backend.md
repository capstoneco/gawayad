# GawaYad MVP | Contractor Backend Requirements

**Version:** 1.0 | **Scope:** Backend APIs consumed by the Contractor frontend | **Status:** Proposed specification for product-owner approval

## 1. Objective and boundaries

Provide secure, documented backend APIs for Contractor frontend requirements **CTR-FE-01 through CTR-FE-11**, supporting onboarding, manual screening, shortlisted opportunities, quotations, assigned projects, milestone evidence, inspection findings, payment visibility and feedback.

- **Contractor** owns and accesses their permitted records.
- **Administrator (GawaYad)** performs manual screening, shortlisting, inspection entry, dispute coordination and payment confirmation through protected internal operations.
- **Home Owner** actions are external dependencies; do not grant Contractor homeowner approval privileges. Until the homeowner application exists, use controlled test fixtures in non-production environments only.
- Do not implement automatic matching, in-app chat, public ratings, escrow, wallets or direct money movement.
- Backend is the source of truth for permissions, validation, state transitions and audit events. Frontend controls are not security boundaries.

## 2. Requirements and acceptance criteria

### CTR-BE-01 | Contractor identity and session
**Actor:** Contractor  
**Story:** As a Contractor, I want to register and authenticate so that I can securely access my workspace.  
**Frontend mapping:** CTR-FE-01

1. Registration validates required identity/contact fields and rejects duplicate account identifiers with a structured conflict response.
2. Authenticated requests resolve a stable user ID and Contractor role; unauthenticated requests receive `401`.
3. A Contractor cannot access another Contractor's profile, documents or assigned records; deny access server-side, preferably without revealing whether a record exists.
4. Use the repository's existing identity provider where available; never store plaintext passwords or create custom authentication unnecessarily.

### CTR-BE-02 | Contractor profile
**Actor:** Contractor  
**Story:** As a Contractor, I want to save and update my contact, business and experience details.  
**Frontend mapping:** CTR-FE-02

1. `GET /api/v1/contractor/me` returns only the authenticated Contractor's profile and screening summary.
2. `PATCH /api/v1/contractor/me` validates editable fields, persists changes and returns the updated profile.
3. Restricted fields, including screening outcome and reviewer identity, cannot be modified through Contractor endpoints.
4. Updates record actor, timestamp and changed fields in an audit event.

### CTR-BE-03 | Screening documents and submission
**Actor:** Contractor  
**Story:** As a Contractor, I want to submit credentials and work samples for GawaYad's manual review.  
**Frontend mapping:** CTR-FE-03

1. The API accepts metadata for identity, professional/business evidence where applicable, work experience and sample projects.
2. Uploads enforce configurable MIME type, size and file-count limits, private storage and ownership checks; unsafe files are rejected.
3. A completed submission transitions `Draft → Pending review` and returns an application ID and submission timestamp.
4. Incomplete applications return field-level validation errors; Contractors cannot assign `Screened` or `Rejected` statuses.

### CTR-BE-04 | Screening status and information requests
**Actor:** Contractor  
**Story:** As a Contractor, I want to see my screening result and respond to requests for more information.  
**Frontend mapping:** CTR-FE-04

1. The status endpoint returns `Draft`, `Pending review`, `More information required`, `Screened` or `Rejected`, with an appropriate user-facing label.
2. For `More information required`, the response includes actionable requests and permitted resubmission fields.
3. Resubmission retains previous versions and moves the application to `Pending review` for manual re-review.
4. Only Administrator may record a screening decision; the public label must be **Screened by GawaYad**, not accredited.

### CTR-BE-05 | Shortlisted opportunities
**Actor:** Contractor  
**Story:** As a Contractor, I want to retrieve projects shortlisted for me.  
**Frontend mapping:** CTR-FE-05

1. The opportunities list returns only opportunities published to the authenticated, currently Screened Contractor.
2. Details expose only approved location summary, project type, scope, budget guidance, target schedule and authorized attachments.
3. Requests for unshortlisted opportunities are denied; list responses support pagination and filtering by response status.

### CTR-BE-06 | Quotations and declines
**Actor:** Contractor  
**Story:** As a Contractor, I want to quote or decline a shortlisted opportunity.  
**Frontend mapping:** CTR-FE-06

1. A shortlisted Contractor can submit price, currency, inclusions, exclusions and proposed schedule for an open opportunity.
2. Validation rejects invalid amounts, missing mandatory fields, expired/closed opportunities and unauthorized submissions.
3. A quotation is associated with Contractor and opportunity IDs, version and timestamp; a decline records the decision.
4. A quotation cannot be revised after selection without an approved business rule; do not silently overwrite an existing quotation.

### CTR-BE-07 | Assigned projects and milestones
**Actor:** Contractor  
**Story:** As a Contractor, I want to retrieve my awarded projects and agreed milestone plan.  
**Frontend mapping:** CTR-FE-07

1. Project listing and detail endpoints return only projects assigned to the authenticated Contractor.
2. Details include scope, inclusions/exclusions, signed agreement document reference, schedule, milestone order, evidence checklist, amount and status.
3. The Contractor cannot change agreed terms, milestone values or project activation state.
4. Completion submissions are rejected unless the project is `Active` and the milestone is eligible.

### CTR-BE-08 | Progress evidence and completion request
**Actor:** Contractor  
**Story:** As a Contractor, I want to submit dated photos and progress notes and request inspection.  
**Frontend mapping:** CTR-FE-08

1. A Contractor can create progress submissions only against eligible milestones on their own Active project.
2. Required summary, photo evidence and metadata are validated; uploads are private and associated with the milestone and submitter.
3. Completion request changes the milestone to `Submitted`, records submission time and returns the new state.
4. Duplicate completion requests, requests against Paid milestones and unassigned projects are rejected.

### CTR-BE-09 | Inspection findings and rework
**Actor:** Contractor  
**Story:** As a Contractor, I want to retrieve deficiencies and resubmit corrected evidence.  
**Frontend mapping:** CTR-FE-09

1. Contractor can retrieve inspection checklist results, findings, photos and required corrections for assigned milestones.
2. Only milestones in `Rework required` accept corrective resubmission; new evidence is versioned without deleting prior records.
3. Resubmission returns the milestone to `Submitted` and requires another Administrator-recorded inspection.
4. Contractor cannot create or alter official inspection results.

### CTR-BE-10 | Milestone approval and payment visibility
**Actor:** Contractor  
**Story:** As a Contractor, I want accurate milestone, concern and payment status information.  
**Frontend mapping:** CTR-FE-10

1. Status responses distinguish `Awaiting homeowner review`, `On hold / dispute`, `Approved for release` and `Paid`.
2. A milestone becomes eligible for release only after a passed inspection, explicit homeowner approval and absence of unresolved holds.
3. `Paid` is recorded only after Administrator captures external payment-partner confirmation, amount, date and transaction reference.
4. Contractor endpoints are read-only for approvals, dispute resolution and payment confirmations; repeated partner confirmations must not create duplicate payment records.

### CTR-BE-11 | Project closure and feedback
**Actor:** Contractor  
**Story:** As a Contractor, I want to view closure details and submit private feedback.  
**Frontend mapping:** CTR-FE-11

1. Contractor can retrieve final inspection, punch-list and turnover details for assigned projects.
2. Feedback is accepted only when the project is `Closed`, subject to the agreed feedback window and validation rules.
3. Feedback is stored privately for Administrator access and never exposed as a public rating or ranking.

### CTR-BE-12 | Shared authorization, audit and API reliability
**Actor:** Administrator (GawaYad), Contractor  
**Story:** As GawaYad, I want consistent access controls and traceable changes so that the Contractor experience is reliable and auditable.  
**Frontend mapping:** All CTR-FE stories

1. Every endpoint checks authentication, role and object-level ownership or assignment; direct URL or ID manipulation cannot bypass access restrictions.
2. All state-changing operations record actor, timestamp, action, entity ID and before/after state where applicable.
3. APIs use a consistent response/error contract, pagination and UTC ISO 8601 timestamps; monetary values use explicit currency and integer minor units or precise decimals, never floating-point arithmetic.
4. File retrieval uses authorized short-lived access or a protected streaming endpoint; private storage paths are never publicly exposed.

## 3. Proposed REST API contract

All paths are **proposed**, not existing endpoints. Use `/api/v1` unless the repository already establishes a compatible convention. Authenticate using the existing platform mechanism.

| Method | Endpoint | Purpose | Frontend | Authorization |
|---|---|---|---|---|
| POST | `/auth/register` | Register Contractor (or use existing identity provider) | FE-01 | Public, rate-limited |
| POST | `/auth/session` | Sign in (only if repository requires it) | FE-01 | Public, rate-limited |
| GET | `/contractor/me` | Profile and screening summary | FE-02 | Contractor self |
| PATCH | `/contractor/me` | Edit profile | FE-02 | Contractor self |
| POST | `/contractor/me/documents` | Upload document or initiate secure upload | FE-03 | Contractor self |
| DELETE | `/contractor/me/documents/{documentId}` | Remove draft attachment | FE-03 | Contractor owner, draft only |
| POST | `/contractor/me/screening/submissions` | Submit/resubmit screening | FE-03/04 | Contractor self |
| GET | `/contractor/me/screening` | Status, requests and submission history | FE-04 | Contractor self |
| GET | `/contractor/opportunities` | Paginated shortlisted opportunities | FE-05 | Screened Contractor |
| GET | `/contractor/opportunities/{id}` | Opportunity detail | FE-05 | Shortlisted Contractor |
| POST | `/contractor/opportunities/{id}/quotations` | Submit quotation | FE-06 | Shortlisted Contractor |
| POST | `/contractor/opportunities/{id}/decline` | Decline opportunity | FE-06 | Shortlisted Contractor |
| GET | `/contractor/projects` | Assigned projects | FE-07 | Contractor assigned |
| GET | `/contractor/projects/{id}` | Project and milestone detail | FE-07 | Contractor assigned |
| POST | `/contractor/projects/{id}/milestones/{milestoneId}/evidence` | Upload progress evidence | FE-08/09 | Assigned Contractor |
| POST | `/contractor/projects/{id}/milestones/{milestoneId}/completion-requests` | Submit/re-submit for inspection | FE-08/09 | Assigned Contractor, eligible state |
| GET | `/contractor/projects/{id}/milestones/{milestoneId}/inspections` | Inspection history and deficiencies | FE-09 | Contractor assigned |
| GET | `/contractor/projects/{id}/milestones/{milestoneId}/payment-status` | Read-only payment status | FE-10 | Contractor assigned |
| GET | `/contractor/projects/{id}/closure` | Final inspection and turnover | FE-11 | Contractor assigned |
| POST | `/contractor/projects/{id}/feedback` | Submit private feedback | FE-11 | Contractor assigned, Closed |

**Administrator dependencies (protected internal APIs or existing admin tooling):** screening decisions and information requests; manual shortlisting; award/agreement and milestone setup; engineer inspection entry; dispute hold/resolution; payment partner confirmation; project closure. Implement the minimum necessary for end-to-end integration, never expose these actions through Contractor endpoints.

## 4. API payload conventions and examples

### Standard success envelope

```json
{
  "data": {
    "id": "ctr_123",
    "screeningStatus": "PENDING_REVIEW"
  },
  "meta": { "requestId": "req_abc" }
}
```

### Standard validation/error envelope

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please correct the highlighted fields.",
    "fields": { "businessName": "Business name is required." },
    "requestId": "req_abc"
  }
}
```

Use `400` for malformed requests, `401` for unauthenticated, `403` for forbidden operations, `404` for unavailable/non-visible resources, `409` for invalid state or duplicates, `413` for oversized files, `415` for unsupported file types and `422` for field validation failures. Pick a consistent `400`/`422` convention and document it in OpenAPI. Never expose stack traces or sensitive record existence.

### Screening submission request example

```json
{
  "experienceSummary": "Residential renovation projects",
  "sampleProjectIds": ["sample_1"],
  "documentIds": ["doc_1", "doc_2"]
}
```

### Quotation request example

```json
{
  "amountMinor": 25000000,
  "currency": "PHP",
  "inclusions": ["Electrical works"],
  "exclusions": ["Permit fees"],
  "proposedStartDate": "2027-01-15",
  "proposedEndDate": "2027-02-15"
}
```

Amounts and dates above are **illustrative synthetic examples**, not GawaYad commercial terms. Currency, field formats and precision must be confirmed.

## 5. Proposed domain entities

| Entity | Key fields and relationships |
|---|---|
| User | id, identityProviderSubject, role, createdAt |
| ContractorProfile | userId, contact, businessDetails, experience, screeningStatus |
| ScreeningApplication | id, contractorId, status, submittedAt, reviewRequests, versions |
| Document | id, ownerId, entityType/entityId, privateStorageKey, type, size, checksum, version |
| Project | id, homeownerId, contractorId, scope, status, schedule |
| Shortlist | projectId, contractorId, publishedAt, status |
| Quotation | id, projectId, contractorId, amountMinor, currency, scope, schedule, version, status |
| Agreement | projectId, signedDocumentId, agreedTerms, signedAt |
| Milestone | id, projectId, sequence, requirements, amountMinor, currency, status |
| ProgressSubmission | id, milestoneId, contractorId, summary, evidenceIds, version, submittedAt |
| InspectionReport | id, milestoneId, inspectorName, findings, deficiencies, result, inspectedAt |
| HomeownerDecision | id, milestoneId, decision, reason, decidedAt |
| Dispute | id, milestoneId, status, reason, resolution |
| PaymentRecord | id, milestoneId, partnerReference, amountMinor, currency, confirmedAt, status |
| ProjectClosure | projectId, finalInspection, punchList, turnoverConfirmedAt |
| Feedback | id, projectId, contractorId, content, submittedAt |
| AuditEvent | id, actorId, entityType, entityId, action, before, after, occurredAt |

Implement only entities needed for the current vertical slice. Avoid building a generic workflow engine.

## 6. State machines and invariants

**Screening:** `DRAFT → PENDING_REVIEW → SCREENED | MORE_INFO_REQUIRED | REJECTED`; `MORE_INFO_REQUIRED → PENDING_REVIEW` after resubmission. Rejection appeal/reapplication is **decision required**.

**Project:** `SUBMITTED → SHORTLISTING → CONTRACTOR_SELECTED → AWAITING_SETUP → ACTIVE → CLOSING → CLOSED` (administrator-managed; exact states are proposed).

**Milestone:** `NOT_STARTED → SUBMITTED → INSPECTION → REWORK_REQUIRED → SUBMITTED` or `INSPECTION → AWAITING_HOMEOWNER_REVIEW → APPROVED_FOR_RELEASE → PAID`; `AWAITING_HOMEOWNER_REVIEW → ON_HOLD_DISPUTE` when concern is raised. Return from hold must follow a documented resolution and reapproval process.

**Non-negotiable invariants:**
- A Contractor cannot change screening, inspection, homeowner approval, dispute resolution or payment confirmation directly.
- `PAID` requires partner-confirmed release, passed inspection, explicit homeowner approval and no unresolved hold.
- Every evidence resubmission is a new version; history is retained.
- No duplicate quotation/completion/payment event is accepted accidentally; use unique constraints and idempotency keys for retry-prone operations.
- Status transitions are transactional and validated on the server.

## 7. Security and non-functional requirements

- Enforce RBAC plus resource-level checks at the service/data-access boundary, not only controllers.
- Apply input schema validation, upload limits, malware-scanning strategy, safe filenames and private object storage.
- Avoid sensitive data in logs; protect credentials, identity evidence and signed agreements in transit and at rest.
- Implement pagination, stable sorting and bounded filters for lists.
- Return predictable errors and request IDs; log failed transitions and authorization denials safely.
- Use API versioning and publish an OpenAPI contract with example payloads and status codes.
- Add unit, integration and authorization tests; use contract tests against the frontend mock interfaces.
- Define retention, deletion, backup and observability rules before production release.

## 8. Backend implementation phases and traceability

| Phase | Backend stories | Frontend consumer | Primary deliverable |
|---|---|---|---|
| BE-1: Onboarding | BE-01 to BE-04, shared BE-12 | FE-01 to FE-04 | Auth integration, profile, secure upload, screening submission/status |
| BE-2: Opportunities | BE-05 to BE-06 | FE-05 to FE-06 | Shortlist visibility, quotation/decline APIs |
| BE-3: Execution | BE-07 to BE-08 | FE-07 to FE-08 | Assigned project/milestone reads, evidence submission |
| BE-4: Verification | BE-09 to BE-10 | FE-09 to FE-10 | Inspection/rework reads, payment status and protected admin recording |
| BE-5: Closure | BE-11 | FE-11 | Closure reads and private feedback |

For each acceptance criterion, maintain traceability: **backend requirement → endpoint/service → test case → frontend consumer**. Include negative tests for unauthorized ownership, invalid states and upload failures.

## 9. Decisions required before production

1. Authentication provider, account verification and account recovery flow.
2. Mandatory contractor profile fields, accepted evidence and screening checklist.
3. File limits, malware scan, privacy/retention/deletion policy and permitted document access.
4. Shortlist visibility rules, quotation expiration, revision and withdrawal policy.
5. Milestone evidence checklist, timestamp requirements and duplicate submission policy.
6. Homeowner review window, dispute escalation, reapproval and exception policy.
7. Payment partner, confirmation mechanism, currency, refunds, partial releases and reconciliation.
8. Feedback window, allowed edits and project cancellation behavior.

Do not invent these rules. Make configuration or explicit TODOs where safe; block production behavior that depends on unresolved financial or authorization policy.

## 10. GitHub Copilot Chat implementation prompt

```text
Act as a senior backend engineer implementing APIs for the GawaYad Contractor frontend. Use this document (CTR-BE-01 to CTR-BE-12) and the Contractor frontend requirements (CTR-FE-01 to CTR-FE-11) as the source of truth.

Inspect the repository first. Reuse its backend framework, database approach, identity provider, conventions and test tooling. Do not introduce a new stack or overengineer. Define an OpenAPI contract that matches the frontend's typed mock service interfaces and identify mismatches before implementation.

Implement backend-only functionality in vertical slices. Start with BE-1 only: authenticated Contractor identity, own-profile GET/PATCH, secure document submission, screening application/status and Administrator-only manual screening decisions needed to test the flow. Do not implement future phases until instructed.

Enforce server-side role and record ownership checks, input/file validation, private storage, audit events, explicit state transitions and consistent errors. Do not implement escrow, wallets, direct payments, automated matching, chat or a full Home Owner application. Use non-production fixtures for homeowner actions when needed; never allow Contractors to approve milestones or mark payments Paid.

Before coding, output: repository assessment; endpoint and payload contract; minimal entity changes; auth/access matrix; state transitions; files to modify; BE-to-FE-to-test traceability; unresolved business decisions. Then implement BE-1 with migrations as needed, unit/integration/authorization/contract tests, OpenAPI docs and concise local setup instructions. Stop after BE-1 and summarize test results and any remaining gaps.
```

---

**Source and interpretation:** Derived from the GawaYad MVP process and Contractor frontend requirements developed earlier. Endpoint names, domain entities, error shapes and technical controls are proposed implementation details for validation, not claims that these services already exist.
