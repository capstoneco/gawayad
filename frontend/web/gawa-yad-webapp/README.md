# GawaYad Contractor Frontend

The web MVP implements the Contractor experience in
[`docs/requirements/contractor-frontend.md`](../../../docs/requirements/contractor-frontend.md),
covering CTR-FE-01–11 with responsive screens and fictional, in-memory records.
It does not implement homeowner or administrator signup, production
authentication, backend APIs, file uploads, or real payment processing.

## Entry and demo boundaries

The app opens directly to sign-in. Registration collects contractor contact
details and opens a Draft profile in the local mock workspace. Sign-in is a
visible mock failure; **Try contractor demo** opens seeded sample data. No
passwords, accounts, or profile changes are persisted or sent over the
network. Use made-up details.

Fixture scenarios are hidden in the normal contractor experience. To inspect
simulated external GawaYad, inspector, and payment states, open the app with
`?preview=1`. This opt-in preview changes fixture inputs; it is not an
approval, dispute-resolution, or payment control. The workspace banner labels
mock records and clarifies that files are not uploaded.

## Structure and shared contracts

- `src/app/app.tsx` owns the login/signup mock boundary and only enables fixture
  tools for the explicit preview query.
- `src/app/contractor/contractor-workspace.tsx` composes the contractor
  navigation and separate Profile, Screening, Opportunities, Quotations,
  Projects, Inspections, Payments, and Closure screens. Projects opens on the
  assigned-project list with status filters and title/location search; selecting
  Manage milestones opens that project's existing agreement, scope and
  milestone details. Opportunities shows only the provided shortlist, with
  title/location/scope search and location/project-type filters. Details opens
  a compact project overview, budget guidance, schedule, scope and documents;
  Prepare quote loads and focuses the quotation form on demand. The list Quote
  shortcut opens the same editor directly. Submitted and declined responses
  remain read-only, with their scope and documents still available. On phones, Menu reveals all workspace destinations;
  selecting a destination closes it, and Escape closes it and restores focus.
  The shared desktop sidebar is 232 px wide; phones retain the compact Menu.
  Profile uses a compact business summary and keyboard-accessible Contact,
  Business, Service areas and Projects tabs. Save validates every section, opens
  the first invalid section and focuses its inline error without losing edits.
  Cancel restores the saved profile across all sections; saving disables edits
  and errors retain drafts. Inactive fields stay mounted for native constraint
  validation and draft retention, but only the selected panel is visible.
  Project examples remain optional text/value records, not a public portfolio;
  no profile/cover uploads, ratings, addresses or capacity fields are invented.
  Screening groups the three required document types in upload cards beneath
  the canonical application status and review note. Missing documents show
  linked inline errors and focus the first missing file; invalid replacements
  retain earlier valid selections. Submission disables editing, confirms Pending
  review and leaves decisions read-only. Follow-up reuses the latest documents;
  earlier records remain immutable and expand on demand. No extra license numbers,
  issuing authorities, expiry fields, verified-builder claims or deletion of
  submitted records are invented. The existing 10 MB limit and metadata-only
  file handling are retained, rather than the reference image's 15 MB limit.
  Payments groups milestone records by assigned project with All, Open, Paid
  and On hold filters. Open includes every status except Paid and On hold /
  dispute; rows retain their canonical shared status labels. Confirmed amount
  and date display independently when supplied for Paid records, including a
  supplied zero amount. Missing confirmations are explicit. On narrow screens,
  the same accessible table stacks into labeled records without page overflow.
  No escrow ledger, bank verification, payout, payment-method or approval
  controls are added. Workspace topbars use the short navigation labels.
  Inspections uses numbered milestone cards, canonical shared statuses, due
  dates and amounts. Recorded findings are distinct from an active rework
  request; no fabricated Locked/Disputed status or escrow controls are added.
  Reports & history expands inspector checklists, deficiency/correction
  descriptions, photo metadata and all previous evidence submissions on demand.
  Only Active projects with Rework required milestones offer Fix; its focused
  form reuses the existing evidence validation and reinspection service.
  Requests retain earlier reports and submissions. Photos remain filename/size
  metadata, not invented images or real uploads.
  Closure opens on closed-project cards with an original local illustration,
  not project photographs. View closure opens final inspection, punch-list,
  turnover and the sample agreement. Back restores focus to the opened card.
  Enabled private feedback validates empty/whitespace comments inline and
  retains drafts on service errors; submitted feedback stays read-only and
  is never a public rating or ranking. No portfolio uploads, public showcases,
  editing/deleting closed work or contractor closure approvals are added.
- `src/app/contractor/fixtures.ts` contains fictional records;
  `mock-service.ts` is the replaceable, in-memory adapter with validation and
  guarded contractor transitions.
- `src/app/contractor/models.ts` re-exports business contracts from the pure
  mobile domain model and retains only web workspace/navigation state locally.
- `libs/gawa-yad/domain/src/models/contractor-workflow.model.ts` owns shared
  Contractor profile, screening, opportunity, quotation, project, milestone,
  inspection, payment-status, and private feedback types. Web
  `ProjectMilestone` extends the shared ISO-date `Milestone`; mobile project
  state, seeds, `MilestoneRow`, `ProgressScreen`, and `ApproveScreen` consume
  the same `Milestone` and canonical statuses. Project views format milestone dates at the display boundary using the shared
  domain `utils/date.util.ts` formatter; Inspection and Payment records retain
  full ISO dates. Mobile public contractor discovery remains a
  separate model from a private Contractor profile.

File selection keeps metadata only (name, MIME type and size) in memory; file
contents are never read, stored, or uploaded. Payment and screening values are
illustrative. Contractor screens provide no authority to approve work, clear
disputes, or mark payments Paid.

## Deferred loading

The account screen loads without the contractor workspace. Entering the demo
or completing mock registration requests the workspace code and styles; the
quotation editor loads only when requested. Profile, Screening, Payment, Closure and Inspection code/styles
load only when their destination is selected. Loading states are announced. A
failed view shows a reload action and warns that reloading clears demo changes.
Each destination has an isolated recovery boundary, so a failed lazy view
does not block the other destinations. Playwright verifies request timing
and quotation, Profile, Screening, Payment, Closure and Inspection load-failure recovery.
Inspection report/history bodies and correction forms mount only when opened.

## CTR-FE acceptance coverage

| Requirement                           | Verification                                                                                                                                                                                                                                             |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CTR-FE-01 Registration/sign-in        | `app.spec.tsx`, `contractor.spec.tsx`, `e2e/src/example.spec.ts` — direct entry, mock failure, Contractor-only Draft registration, invalid and duplicate fields                                                                                          |
| CTR-FE-02 Profile                     | `profile-screen.spec.tsx`, `contractor.spec.tsx`, `e2e/src/contractor.spec.ts` — keyboard sections, cross-section inline validation/focus, draft retention, Save/Cancel and saving/error/saved states                                                    |
| CTR-FE-03–04 Screening                | `screening-screen.spec.tsx`, `contractor.spec.tsx`, `mock-service.spec.ts`, `e2e/src/contractor.spec.ts` — required metadata, inline validation/focus, invalid replacements, submitting/error/success states, follow-up, history and read-only decisions |
| CTR-FE-05–06 Opportunities/quotations | `contractor.spec.tsx`, `mock-service.spec.ts` — provided shortlist cards, combined search/location/project-type filters, independent quotations, details/quote focus, empty/unavailable, quote/decline and read-only responses                           |
| CTR-FE-07–08 Projects/progress        | `contractor.spec.tsx`, `mock-service.spec.ts`, `e2e/src/contractor.spec.ts` — assigned-project cards, combined status/search filters, list-state return, agreement, status eligibility, dated evidence and paid read-only behavior                       |
| CTR-FE-09 Inspections                 | `inspections-screen.spec.tsx`, `contractor.spec.tsx`, `e2e/src/contractor.spec.ts` — canonical milestone cards, reports/evidence history, rework-only forms, file/missing-evidence validation, preserved drafts and submitted history                    |
| CTR-FE-10 Payment tracking            | `payments-screen.spec.tsx`, `contractor.spec.tsx`, `e2e/src/contractor.spec.ts` — project grouping, stable filter counts, empty states, canonical status, independent optional paid confirmations and no payment-authority controls                      |
| CTR-FE-11 Closure/feedback            | `closure-screen.spec.tsx`, `contractor.spec.tsx`, `e2e/src/contractor.spec.ts` — closed-only cards, focus/back navigation, final inspection, punch-list, turnover, enabled/disabled/private feedback, inline validation, submission and service errors   |
| Responsive/accessibility              | Playwright account and contractor journeys at 320, 768, 1024 and 1440 px; focus, mobile disclosure/Escape, short-height sidebar access, overflow and console/network checks                                                                              |
| Shared mobile milestone contract      | Mobile `App.spec.tsx` — shared review status, formatted due date and read-only paid state; mobile TypeScript check                                                                                                                                       |

## Validation commands

Run from `frontend/web/gawa-yad-webapp` (installed workspace dependencies
only):

```sh
npx jest --config jest.config.cts --runInBand --coverage --coverageReporters=json-summary --coverageReporters=json --coverageReporters=text-summary
npx tsc --noEmit -p tsconfig.app.json
npx tsc --noEmit -p tsconfig.spec.json
npx tsc --noEmit -p e2e/tsconfig.json
npx vite build
npx eslint --config eslint.config.mjs src/main.tsx src/app/app.tsx src/app/app.spec.tsx src/app/components src/app/constants src/app/models src/app/utils src/app/contractor e2e/src jest.config.cts
npx prettier --check src/main.tsx src/app/app.tsx src/app/app.spec.tsx src/app/app.module.scss src/app/components src/app/constants src/app/models src/app/utils src/app/contractor e2e/src/example.spec.ts e2e/src/contractor.spec.ts jest.config.cts README.md
npx playwright test --config e2e/playwright.config.mts
```

Chromium Playwright saves dashboard and fallback screenshots under
`/tmp/gawayad-aligned-*.png`. Screen-specific captures use the paths below.
Screening screenshots are saved to `/tmp/gawayad-screening-{desktop,mobile,tablet,1024,error-desktop,error-mobile,pending,follow-up-desktop,follow-up-mobile,records}.png`. Projects list and detail
screenshots are saved to `/tmp/gawayad-projects-reference-{desktop,mobile,tablet,detail,empty}.png`.
Profile screenshots are saved to `/tmp/gawayad-profile-{desktop,mobile,tablet,1024,business,areas,projects,error-desktop,error-mobile}.png`.
Inspection screenshots are saved to `/tmp/gawayad-inspection-{desktop,mobile,tablet,1024,history,rework-desktop,rework-mobile}.png`.
Closure screenshots are saved to `/tmp/gawayad-closure-{desktop,mobile,tablet,1024,detail-desktop,detail-mobile,submitted}.png`.
Payment screenshots are saved to `/tmp/gawayad-payments-{desktop,mobile,tablet,1024,empty}.png`.
Opportunities screenshots are saved to `/tmp/gawayad-opportunities-{desktop,mobile,menu,details,empty}.png`.

Run from `frontend/mobile/gawa-yad-mobile`:

```sh
npx nx test gawa-yad --runInBand
npx nx lint gawa-yad
npx tsc --noEmit -p apps/gawa-yad/tsconfig.app.json
npx tsc --noEmit -p libs/gawa-yad/tsconfig.json
```
