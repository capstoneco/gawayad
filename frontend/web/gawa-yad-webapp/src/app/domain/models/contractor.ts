import type {
  ContractorProfile,
  ContractorProject,
  Opportunity,
  Quote,
  ScreeningEntry,
  ScreeningStatus,
} from '../../../../../../mobile/gawa-yad-mobile/libs/gawa-yad/domain/src/models/contractor-workflow.model';

export type {
  ContractorProfile,
  ContractorProject,
  DocumentKind,
  FileMetadata,
  InspectionReport,
  Milestone,
  MilestoneStatus,
  Opportunity,
  ProjectExample,
  ProjectMilestone,
  ProjectStatus,
  ProgressSubmission,
  Quote,
  QuoteStatus,
  ScreeningDocument,
  ScreeningEntry,
  ScreeningStatus,
} from '../../../../../../mobile/gawa-yad-mobile/libs/gawa-yad/domain/src/models/contractor-workflow.model';

export type DemoScenario =
  | 'Standard review'
  | 'Draft application'
  | 'More information requested'
  | 'Screened'
  | 'Rejected'
  | 'Opportunity unavailable'
  | 'Project awaiting setup'
  | 'Rework required'
  | 'Payment on hold'
  | 'Approved for release'
  | 'Paid milestone'
  | 'Service unavailable';

export type ContractorWorkspaceState = {
  profile: ContractorProfile;
  screeningStatus: ScreeningStatus;
  screeningNote: string;
  screeningHistory: ScreeningEntry[];
  opportunities: Opportunity[];
  quotes: Quote[];
  projects: ContractorProject[];
  scenario: DemoScenario;
};

export type ContractorSection =
  | 'Overview'
  | 'Profile'
  | 'Screening'
  | 'Opportunities'
  | 'Quotations'
  | 'Projects'
  | 'Inspections'
  | 'Payments'
  | 'Closure';
