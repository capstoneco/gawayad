export type MilestoneStatus = 'Paid' | 'For Approval' | 'Pending';

export interface Milestone {
  id: string;
  title: string;
  date: string;
  amount: number;
  status: MilestoneStatus;
}

export interface ProjectSummary {
  title: string;
  totalCost: number;
  timelineWeeks: number;
  progressPercent: number;
}
