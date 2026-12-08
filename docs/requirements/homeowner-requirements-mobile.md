# GawaYad MVP | Home Owner Mobile Business Requirements (UI/UX First)

**Status:** Proposed business requirements for product-owner validation  
**Primary user:** Home Owner  
**Platform:** Mobile application (iOS and Android experience; implementation technology not prescribed)

## 1. Business goal

Enable a homeowner to register a project, review manually shortlisted screened contractors, compare quotations, understand agreed milestones, monitor independent inspections, approve or raise concerns, and track externally confirmed payments through a simple, trustworthy mobile experience.

## 2. Scope and UX principles

**In scope:** homeowner onboarding, project intake, shortlist and quotation review, contractor selection, agreement and milestone visibility, progress and inspection review, approval/concern, payment status, closure, notifications and basic help.

**Out of scope:** automated matching, in-app chat, public ratings, complex dashboards, custom wallets, escrow or direct money transfer. Screening, matching, inspections and dispute coordination remain GawaYad-led processes.

**Mobile design principles:**
- Use a clear primary action on every screen.
- Prefer short, guided forms with progress and review steps.
- Make trust signals transparent: screened is not accredited; inspection is independently recorded; payment is handled by an authorized partner.
- Use readable language, accessible tap targets, labels and contrast.
- Make loading, empty, error, success and offline/interrupted states understandable.
- Do not rely on color alone to communicate statuses.
- Require explicit confirmation for contractor selection and milestone approval.

## 3. Home Owner user stories and acceptance criteria

### HO-UX-01: Welcome, sign-up and sign-in

**Assigned user:** Home Owner

**User story:** As a Home Owner, I want a simple onboarding experience so I can access my projects.

**UI/UX acceptance criteria:**

1. **AC1:** The welcome screen explains the service in plain language and provides Sign up and Sign in.
2. **AC2:** Registration collects only essential contact details; required fields and errors are clearly shown.
3. **AC3:** The user can return to an unfinished form without losing entered data during the current session.

### HO-UX-02: Home dashboard

**Assigned user:** Home Owner

**User story:** As a Home Owner, I want a clear overview of my projects and next actions so I know what to do.

**UI/UX acceptance criteria:**

1. **AC1:** The home screen shows active projects, current milestone status and the most important next action.
2. **AC2:** A first-time user sees a helpful empty state with Create a project.
3. **AC3:** Status labels use plain language and are not conveyed by color alone.

### HO-UX-03: Create a project

**Assigned user:** Home Owner

**User story:** As a Home Owner, I want a guided form to describe my project so GawaYad can find suitable contractors.

**UI/UX acceptance criteria:**

1. **AC1:** A step-by-step form captures location, project type, scope, budget, target schedule, contact details and optional plans/photos.
2. **AC2:** Each step provides examples, progress indication and inline validation; users can go Back without losing answers.
3. **AC3:** A review screen summarizes all entered details before submission; successful submission displays a project reference and Submitted status.

### HO-UX-04: Track matching progress

**Assigned user:** Home Owner

**User story:** As a Home Owner, I want to see when GawaYad is preparing a shortlist so I understand the next step.

**UI/UX acceptance criteria:**

1. **AC1:** Project detail shows Submitted, Matching in progress or Shortlist ready with brief explanations.
2. **AC2:** When no shortlist is available, the UI explains that matching is handled manually and does not invent a completion date.
3. **AC3:** A clear notification or in-app update is shown when a shortlist is published.

### HO-UX-05: Review screened contractors

**Assigned user:** Home Owner

**User story:** As a Home Owner, I want to compare shortlisted contractor profiles so I can make an informed choice.

**UI/UX acceptance criteria:**

1. **AC1:** The shortlist displays only GawaYad-selected contractors with relevant experience, sample projects and screening label.
2. **AC2:** Each profile shows Screened by GawaYad without implying formal accreditation.
3. **AC3:** A contractor comparison view presents consistent fields and does not invent scores or algorithmic rankings.

### HO-UX-06: Review quotations and select

**Assigned user:** Home Owner

**User story:** As a Home Owner, I want to review offers and choose a contractor so I can proceed confidently.

**UI/UX acceptance criteria:**

1. **AC1:** Quotation detail shows price, inclusions, exclusions, proposed schedule and contractor identity in a readable mobile layout.
2. **AC2:** The user can compare available quotations and select one with a confirmation step.
3. **AC3:** The selection screen explains that work and payment are not authorized until the agreement and payment arrangement are confirmed.

### HO-UX-07: Review agreement and milestones

**Assigned user:** Home Owner

**User story:** As a Home Owner, I want to understand scope, schedule and payment milestones before work starts.

**UI/UX acceptance criteria:**

1. **AC1:** The agreement view presents scope, inclusions/exclusions, signed document, milestone descriptions, required evidence and amounts.
2. **AC2:** Milestones appear in a simple ordered list with total agreed amount and payment terms.
3. **AC3:** Missing or unconfirmed agreement/payment setup is clearly shown as Awaiting setup rather than Active.

### HO-UX-08: Monitor project progress

**Assigned user:** Home Owner

**User story:** As a Home Owner, I want to see contractor progress and upcoming milestones so I can stay informed.

**UI/UX acceptance criteria:**

1. **AC1:** Project detail displays current milestone, contractor updates, dated photos and recent activity.
2. **AC2:** Each milestone clearly indicates Not started, Submitted, Under inspection, Rework required, Awaiting review, Approved, On hold or Paid as applicable.
3. **AC3:** Loading, no update and error states are understandable; photos support full-screen viewing.

### HO-UX-09: View inspection report

**Assigned user:** Home Owner

**User story:** As a Home Owner, I want to review independent inspection findings so I can decide on a milestone.

**UI/UX acceptance criteria:**

1. **AC1:** Inspection screen shows milestone checklist, inspection date, engineer findings, photos and deficiencies.
2. **AC2:** The report distinguishes Passed from Deficiencies found and explains what each means.
3. **AC3:** Approval actions are unavailable until a passing inspection report is recorded.

### HO-UX-10: Approve or raise concern

**Assigned user:** Home Owner

**User story:** As a Home Owner, I want to approve verified work or report a concern before payment is released.

**UI/UX acceptance criteria:**

1. **AC1:** A passed milestone shows two distinct actions: Approve milestone and Raise a concern.
2. **AC2:** Approval requires a confirmation screen summarizing milestone and amount, and records the action result.
3. **AC3:** Raising a concern requires a reason and optional evidence; after submission the milestone shows On hold / dispute and payment release is blocked.

### HO-UX-11: Understand payment status

**Assigned user:** Home Owner

**User story:** As a Home Owner, I want to see milestone payment conditions and status so I know when funds are released.

**UI/UX acceptance criteria:**

1. **AC1:** The payment view distinguishes Awaiting verification, Awaiting homeowner approval, Approved for release and Paid.
2. **AC2:** Paid appears only after external payment partner confirmation and shows amount, date and reference when available.
3. **AC3:** The UI does not suggest that GawaYad holds funds or offers an in-app wallet.

### HO-UX-12: View closure and provide feedback

**Assigned user:** Home Owner

**User story:** As a Home Owner, I want to review final inspection and turnover so I can confirm the project is complete.

**UI/UX acceptance criteria:**

1. **AC1:** Closure view shows final inspection, punch-list status, turnover confirmation and milestone payment history.
2. **AC2:** Outstanding punch-list items are prominent and do not appear completed prematurely.
3. **AC3:** When project is Closed, the homeowner can submit simple private feedback with confirmation.

### HO-UX-13: Notifications and help

**Assigned user:** Home Owner

**User story:** As a Home Owner, I want timely updates and clear support options so I do not miss important decisions.

**UI/UX acceptance criteria:**

1. **AC1:** An in-app activity list highlights shortlist availability, inspection reports, review requests, concerns and payment status changes.
2. **AC2:** Each update opens the relevant project or milestone; unread state is visible.
3. **AC3:** Help and contact information for GawaYad are easy to find without building in-app chat.

## 4. Mobile navigation and screen inventory

**Suggested bottom navigation:** Home | Projects | Activity | Profile

| Screen | Key elements | Primary action |
|---|---|---|
| Welcome / Auth | Value proposition, sign-in, registration | Continue |
| Home | Project cards, next-action card, empty state | Create project / Review milestone |
| New Project Wizard | Project details, budget, schedule, uploads, review | Submit project |
| Project Detail | Timeline, current status, milestone list, documents | View next action |
| Shortlist | Contractor cards and screening explanation | View contractor |
| Contractor Detail | Experience, examples, quotation | Compare / Select |
| Quotations | Price, scope, exclusions, schedule | Select contractor |
| Agreement | Terms, signed document, milestones, payment arrangement | Review details |
| Milestone Detail | Progress photos, inspection status | View inspection |
| Inspection Report | Checklist, photos, findings | Approve / Raise concern |
| Concern Form | Reason, attachments, confirmation | Submit concern |
| Payment Status | Milestone amounts, approval and release status | View transaction |
| Project Closure | Final inspection, punch-list, turnover, feedback | Submit feedback |
| Activity / Help | Notifications and GawaYad contact options | Open update / Contact support |

## 5. Core homeowner journey

1. **Get started:** Register or sign in.
2. **Describe project:** Complete a guided intake and submit.
3. **Wait for shortlist:** Track manual matching status.
4. **Choose contractor:** Review screened profiles and quotations; confirm selection.
5. **Understand agreement:** Read scope, milestones and payment setup.
6. **Track progress:** Review dated evidence and milestone statuses.
7. **Review inspection:** Inspect the independent report and decide.
8. **Approve or raise concern:** Record explicit decision before payment eligibility.
9. **Track payment:** See partner-confirmed release status.
10. **Close:** Review final inspection, punch-list, turnover and feedback.

## 6. UX states and validation checklist

For each screen, design and test:
- Default, loading, empty, success, validation-error and service-error states.
- Long text, missing images, slow network and interrupted uploads.
- Keyboard accessibility and screen-reader labels where applicable.
- Mobile portrait layout, safe areas, text scaling and touch targets.
- Destructive or consequential action confirmation.
- Re-entry after app interruption without misleading status or duplicate submission.
- Sensitive information visibility: homeowner sees only their own projects and permitted contractor information.

## 7. Prioritized frontend delivery

| Phase | Stories | Outcome |
|---|---|---|
| **M1: Project onboarding** | HO-UX-01 to HO-UX-04 | Homeowner can sign in, submit project and track matching |
| **M2: Contractor selection** | HO-UX-05 to HO-UX-07 | Homeowner can compare, select and review agreement |
| **M3: Progress and decisions** | HO-UX-08 to HO-UX-10 | Homeowner can inspect evidence, approve or raise concern |
| **M4: Payment and closure** | HO-UX-11 to HO-UX-13 | Homeowner can track payment, closure and updates |

## 8. Dependencies and business decisions to confirm

- Authentication and profile fields, project type/geographic coverage and required project intake fields.
- How contractor quotations are compared and whether any information should be hidden.
- Agreement signing process and confirmation of payment partner setup.
- Homeowner review period, concern escalation and dispute resolution rules.
- Notifications: in-app only initially or push/email as well.
- Whether project drafts, cancellation, edits after submission and feedback editing are supported.
- Accessibility target and language/localization requirements.

## 9. GitHub Copilot prompt for frontend implementation

```text
Act as a senior mobile frontend engineer and product-minded UI/UX developer for the GawaYad Home Owner application. Use docs/requirements/homeowner-mobile-uiux.md as the source of truth, especially HO-UX-01 through HO-UX-13.

Inspect the repository first. Reuse its existing mobile framework, navigation, design system, state management and test conventions. Do not introduce a new framework without approval.

Build frontend-only, using typed mock data and replaceable API adapters. Prioritize a polished, accessible, responsive mobile experience with guided project intake, readable project statuses and trustworthy approval interactions. Include loading, empty, error, success and interrupted-network states.

Implement M1 only: onboarding, Home dashboard, project intake wizard and matching-status tracking (HO-UX-01 through HO-UX-04). Provide a screen map, reusable components, mock models, navigation flow and acceptance-test mapping before coding. Then implement M1 and stop for review.

Do not build backend APIs, real payments, escrow, automated matching, in-app chat, public ratings or full Contractor/Administrator applications. Mark mock data clearly in development. Do not invent unresolved business rules.
```

## 10. Traceability note

This specification adapts the GawaYad MVP process into proposed mobile UI/UX requirements. The source establishes the homeowner journey and manual operating model; detailed screens, navigation, validation and UI states are design proposals for approval.
