# GawaYad MVP | Contractor Frontend Requirements

**Purpose:** Build the Contractor user experience first. This document refines the existing CTR-01 to CTR-10 business requirements into frontend stories and testable UI acceptance criteria.

**Delivery approach:** Frontend-first with mock data and API contracts. Do not implement production backend, database, payment integration, or full Home Owner workflows in this phase.

## 1. Frontend scope

- Responsive Contractor-facing application screens and navigation
- Forms, validation, uploads and confirmation states
- Screening, opportunity, project, inspection and payment status views
- Reusable UI components, accessible interactions and consistent feedback
- Typed API interfaces and mock adapters for realistic frontend flows

## 2. Frontend user stories and acceptance criteria

### CTR-FE-01: Registration and sign-in

**Assigned user:** Contractor

**User story:** As a Contractor, I want a clear registration and sign-in interface so that I can access my GawaYad workspace.

**Acceptance criteria:**

1. Registration form displays required account and contact fields with clear labels.
2. Required, invalid and duplicate values show inline errors without losing entered data.
3. Successful registration takes the user to a Draft contractor profile; sign-in, loading and failure states are visible.

### CTR-FE-02: Profile editor

**Assigned user:** Contractor

**User story:** As a Contractor, I want to view and update my profile so that my information stays current.

**Acceptance criteria:**

1. Profile page groups contact, business, experience and project examples into understandable sections.
2. Editable fields support Save and Cancel; successful saves show confirmation.
3. Draft, saving, saved and error states are distinguishable.

### CTR-FE-03: Screening document submission

**Assigned user:** Contractor

**User story:** As a Contractor, I want to upload screening documents and submit my application so that GawaYad can review it.

**Acceptance criteria:**

1. Document form identifies required evidence and allows file selection, preview or filename review, and removal before submission.
2. Missing required fields or invalid files display actionable validation messages.
3. After successful submission, the UI shows Pending review and prevents contractors from editing screening decisions.

### CTR-FE-04: Screening status and follow-up

**Assigned user:** Contractor

**User story:** As a Contractor, I want to see my screening result and requested changes so that I know what to do next.

**Acceptance criteria:**

1. Status panel clearly displays Pending review, More information required, Screened by GawaYad or Rejected.
2. When more information is required, the UI shows the request and provides an update/resubmit action.
3. Resubmission shows confirmation and retains a visible history or reference to previous submissions.

### CTR-FE-05: Opportunity list and detail

**Assigned user:** Contractor

**User story:** As a Contractor, I want to browse opportunities offered to me so that I can decide which to quote.

**Acceptance criteria:**

1. My Opportunities shows only provided shortlisted opportunities with project type, location summary and schedule.
2. Selecting an opportunity opens scope, budget guidance and permitted attachments.
3. Empty, loading and unavailable states are presented clearly; no public project browsing is exposed.

### CTR-FE-06: Quotation form

**Assigned user:** Contractor

**User story:** As a Contractor, I want to submit or decline an opportunity so that I can respond to the homeowner.

**Acceptance criteria:**

1. Quotation form captures price, inclusions, exclusions and proposed schedule with validation.
2. Submit and Decline are distinct actions with confirmation and resulting status.
3. Submitted quotations have a read-only summary; revisions are not exposed until business rules are agreed.

### CTR-FE-07: Assigned projects and milestones

**Assigned user:** Contractor

**User story:** As a Contractor, I want to see my awarded work and milestones so that I know what is expected.

**Acceptance criteria:**

1. My Projects lists assigned projects and shows Awaiting setup or Active clearly.
2. Project detail displays signed agreement link, scope, milestones, required evidence and payment amounts.
3. Completion-request controls are disabled with explanation unless the project is Active.

### CTR-FE-08: Progress evidence and completion request

**Assigned user:** Contractor

**User story:** As a Contractor, I want to upload photos and progress notes and request inspection so that my completed work can be reviewed.

**Acceptance criteria:**

1. Milestone form accepts progress summary and dated photo evidence, showing selected files and validation errors.
2. Submit completion request is available only for eligible active milestones; a confirmation displays Submitted.
3. Previously Paid milestones show read-only evidence and no completion action.

### CTR-FE-09: Inspection deficiencies and resubmission

**Assigned user:** Contractor

**User story:** As a Contractor, I want to see inspection deficiencies and upload corrections so that I can request reinspection.

**Acceptance criteria:**

1. Inspection detail shows checklist findings, photos, deficiency descriptions and required corrections.
2. For Rework required, the contractor can attach revised evidence and resubmit with confirmation.
3. Previous submissions and inspection reports remain visible in a history view.

### CTR-FE-10: Milestone and payment tracking

**Assigned user:** Contractor

**User story:** As a Contractor, I want to see approval and payment progress so that I understand each milestone’s status.

**Acceptance criteria:**

1. Milestone status is displayed in readable labels including Awaiting homeowner review, On hold / dispute, Approved for release and Paid.
2. Paid detail displays confirmed amount and date when supplied by the backend.
3. The interface provides no contractor controls to approve work, clear disputes or mark Paid.

### CTR-FE-11: Closure and feedback

**Assigned user:** Contractor

**User story:** As a Contractor, I want to review closure details and provide feedback so that I can complete the engagement.

**Acceptance criteria:**

1. Closed project detail shows final inspection, punch-list and turnover information.
2. When enabled, a simple feedback form validates input and shows submission confirmation.
3. Feedback is not shown as a public rating or ranking.

## 3. Screen and navigation map

1. Sign up / Sign in
2. Contractor Dashboard (simple overview)
3. My Profile
4. Screening Documents & Status
5. My Opportunities / Opportunity Details
6. Submit Quotation
7. My Projects / Project Details
8. Milestone Details / Submit Progress
9. Inspection Findings / Resubmit Evidence
10. Payment Status / Closure & Feedback

## 4. Frontend behavior and quality

- **Responsive:** Support phone and desktop layouts without horizontal overflow.
- **Accessibility:** Semantic labels, keyboard navigation, focus indicators, readable contrast and clear errors.
- **States:** Provide loading, empty, error, success and disabled states for each relevant screen.
- **Forms:** Validate client-side for usability; backend validation and authorization remain mandatory in later phases.
- **Files:** Support selection and preview metadata; mock upload progress without claiming permanent storage.
- **Security UX:** Hide unauthorized actions, but do not treat hidden controls as a security boundary.
- **Mocking:** Use typed fixtures and a replaceable API layer. Mark mocked screening, inspection and payment statuses clearly in development.

## 5. Frontend-first implementation order

### Phase FE-1: Onboarding (implement first)

- CTR-FE-01 Registration and sign-in
- CTR-FE-02 Profile editor
- CTR-FE-03 Screening document submission
- CTR-FE-04 Screening status and follow-up

### Phase FE-2: Opportunities

- CTR-FE-05 Opportunity list and detail
- CTR-FE-06 Quotation form

### Phase FE-3: Project execution

- CTR-FE-07 Assigned projects and milestones
- CTR-FE-08 Progress evidence and completion request

### Phase FE-4: Inspection and payment visibility

- CTR-FE-09 Inspection deficiencies and resubmission
- CTR-FE-10 Milestone and payment tracking

### Phase FE-5: Closure

- CTR-FE-11 Closure and feedback

## 6. Dependencies and unresolved decisions

- Confirm branding, design system and navigation conventions.
- Confirm mandatory profile fields and authentication experience.
- Confirm accepted document/photo formats, size limits and upload behavior.
- Confirm quotation revision policy, screening messages and visible project data.
- Confirm feedback availability and closure criteria.
- Backend must later enforce record ownership, screening eligibility, valid transitions and partner-confirmed Paid status.

## 7. GitHub Copilot Chat prompt

```text
Act as a senior frontend engineer building the Contractor-facing GawaYad MVP. Use this Markdown document as the frontend source of truth, especially CTR-FE-01 through CTR-FE-11.

First inspect the existing repository and identify its frontend framework, design system, routing, state management and test tooling. Reuse existing conventions and avoid introducing unnecessary dependencies.

Implement frontend only. Use typed mock data, mock API adapters and realistic state transitions; do not create a production backend, database, escrow, payment processing or Home Owner application. Do not represent mocked payments as real transactions.

Start with FE-1 only: registration/sign-in UI, profile editor, screening document form and screening status/follow-up. Build responsive, accessible screens with client-side validation, loading, empty, error and success states. Include component and interaction tests mapped to each acceptance criterion.

Before coding, show a concise screen/component plan, proposed mock data contracts, files to create or modify and any unresolved product decisions. Then implement FE-1 and stop for review. Future phases must not be implemented until requested.
```

**Source note:** These are proposed frontend refinements of the Contractor MVP business requirements, not a change to the core operating process.
