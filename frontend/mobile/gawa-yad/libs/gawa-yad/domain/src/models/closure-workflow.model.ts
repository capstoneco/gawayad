// Read-only payment facts recorded by GawaYad and the external payment
// partner. Homeowners never write these.
export interface PaymentRecord {
  milestoneId: string;
  approvedAt?: string;
  releasedAt?: string;
  reference?: string;
}

export type PunchStatus = 'Open' | 'In progress' | 'Resolved';

export interface PunchItem {
  id: string;
  description: string;
  milestoneId?: string;
  status: PunchStatus;
  evidence: string[];
  resolution?: string;
}

export interface FinalInspection {
  status: 'Pending' | 'Passed' | 'Deficiencies found';
  date?: string;
  notes?: string;
}

export type TurnoverStatus = 'Not started' | 'Scheduled' | 'Confirmed';

export interface FeedbackAnswers {
  overall: number;
  contractor: number;
  milestones: number;
  inspection: number;
  comments?: string;
}

export interface ClosureState {
  closed: boolean;
  finalInspection: FinalInspection;
  turnover: TurnoverStatus;
  punchList: PunchItem[];
  payments: PaymentRecord[];
  feedback?: FeedbackAnswers;
}

export type ActivityKind =
  | 'project'
  | 'shortlist'
  | 'selection'
  | 'agreement'
  | 'progress'
  | 'inspection'
  | 'approval'
  | 'concern'
  | 'payment'
  | 'closure';

export interface ActivityEvent {
  id: string;
  kind: ActivityKind;
  title: string;
  description: string;
  project: string;
  timestamp: string;
  read: boolean;
  milestoneId?: string;
  target: 'progress' | 'milestone' | 'payment' | 'closure' | 'quotation';
}

export type PaymentStatus =
  | 'Awaiting Verification'
  | 'Awaiting Homeowner Approval'
  | 'Approved for Release'
  | 'On Hold / Dispute'
  | 'Paid';

export type FeedbackResult = { ok: true } | { ok: false; error: string };
