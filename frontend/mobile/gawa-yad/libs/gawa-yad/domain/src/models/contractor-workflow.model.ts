import type { User } from './user.model';

export type ContractorProfile = {
  identity: Pick<User, 'name' | 'email' | 'phone' | 'city'> & {
    role: 'contractor';
  };
  businessName: string;
  yearsExperience: number;
  serviceAreas: string[];
  projectExamples: ProjectExample[];
  profileStatus: 'Draft' | 'Complete';
};

export type ProjectExample = {
  id: string;
  description: string;
  location: string;
  approximateValue: number;
};

export type DocumentKind =
  | 'PCAB license'
  | 'DTI/SEC registration'
  | 'Government ID';
export type FileMetadata = {
  name: string;
  size: number;
  type: string;
};
export type ScreeningDocument = FileMetadata & { kind: DocumentKind };
export type ScreeningStatus =
  | 'Draft'
  | 'Pending review'
  | 'More information required'
  | 'Screened by GawaYad'
  | 'Rejected';

export type ScreeningEntry = {
  date: string;
  status: ScreeningStatus;
  note: string;
  documents: ScreeningDocument[];
};

export type Opportunity = {
  id: string;
  title: string;
  projectType: string;
  location: string;
  schedule: string;
  budgetGuidance: string;
  scope: string[];
  attachment: { label: string; href: string };
};

export type QuoteStatus = 'Draft' | 'Submitted' | 'Declined';
export type Quote = {
  opportunityId: string;
  status: QuoteStatus;
  price: number;
  inclusions: string;
  exclusions: string;
  startDate: string;
  endDate: string;
};

export type MilestoneStatus =
  | 'Pending'
  | 'Awaiting homeowner review'
  | 'On hold / dispute'
  | 'Approved for release'
  | 'Paid'
  | 'Rework required'
  | 'Reinspection requested';

export type Milestone = {
  id: string;
  title: string;
  dueDate: string;
  amount: number;
  status: MilestoneStatus;
};

export type ProgressSubmission = {
  date: string;
  note: string;
  evidence: FileMetadata[];
  status: 'Submitted' | 'Rework required';
};

export type InspectionReport = {
  date: string;
  checklist: { item: string; result: 'Pass' | 'Needs correction' }[];
  deficiency: string;
  correction: string;
  photos: FileMetadata[];
};

export type ProjectMilestone = Milestone & {
  requiredEvidence: string[];
  submissions: ProgressSubmission[];
  inspections: InspectionReport[];
  paidDate?: string;
  confirmedAmount?: number;
};

export type ProjectStatus = 'Awaiting setup' | 'Active' | 'Closed';
export type ContractorProject = {
  id: string;
  title: string;
  location: string;
  status: ProjectStatus;
  agreementHref: string;
  scope: string[];
  milestones: ProjectMilestone[];
  finalInspection: string;
  punchList: string;
  turnover: string;
  feedbackEnabled: boolean;
  feedback?: { rating: number; comments: string; date: string };
};
