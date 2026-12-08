export type MilestoneStage =
  | 'Not started'
  | 'Submitted'
  | 'Under inspection'
  | 'Rework required'
  | 'Awaiting homeowner review'
  | 'Approved for release'
  | 'On hold / dispute'
  | 'Paid';

export type InspectionStatus =
  | 'Pending inspection'
  | 'Inspection passed'
  | 'Deficiencies found';

export interface HomeownerProject {
  name: string;
  type: string;
  contractorName: string;
  scope: string;
  totalCost: number;
  timelineWeeks: number;
}

export interface HomeownerMilestone {
  id: string;
  title: string;
  description: string;
  amount: number;
  dueDate: string;
  stage: MilestoneStage;
}

export interface ProgressUpdate {
  id: string;
  milestoneId: string;
  description: string;
  submittedAt: string;
  photos: string[];
  documents: string[];
  completionRequested: boolean;
}

export interface ChecklistItem {
  item: string;
  passed: boolean;
}

export interface InspectionRecord {
  milestoneId: string;
  status: InspectionStatus;
  date?: string;
  inspector?: string;
  checklist: ChecklistItem[];
  photos: string[];
  deficiencies: string[];
  correctiveActions: string[];
}

export interface Concern {
  milestoneId: string;
  description: string;
  photos: string[];
  submittedAt: string;
}

export interface ProjectState {
  milestones: HomeownerMilestone[];
  updates: ProgressUpdate[];
  inspections: InspectionRecord[];
  concerns: Concern[];
}

export type WorkflowResult =
  | { ok: true; state: ProjectState }
  | { ok: false; error: string };
