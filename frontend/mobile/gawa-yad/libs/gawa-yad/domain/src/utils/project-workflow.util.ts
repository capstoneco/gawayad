import type {
  Concern,
  InspectionRecord,
  MilestoneStage,
  HomeownerMilestone,
} from '../models/project-workflow.model';

// Homeowners only trigger the two transitions out of "Awaiting homeowner
// review"; every other edge belongs to the contractor, GawaYad or the
// payment partner and is listed so invalid jumps can be rejected.
export const MILESTONE_TRANSITIONS: Record<MilestoneStage, MilestoneStage[]> = {
  'Not started': ['Submitted'],
  Submitted: ['Under inspection'],
  'Under inspection': ['Rework required', 'Awaiting homeowner review'],
  'Rework required': ['Submitted'],
  'Awaiting homeowner review': ['Approved for release', 'On hold / dispute'],
  'Approved for release': ['Paid'],
  'On hold / dispute': ['Awaiting homeowner review'],
  Paid: [],
};

export function canTransition(from: MilestoneStage, to: MilestoneStage) {
  return MILESTONE_TRANSITIONS[from].includes(to);
}

export function getApprovalEligibility(
  milestone: HomeownerMilestone,
  inspection: InspectionRecord | undefined,
  concerns: Concern[],
): { eligible: boolean; reason?: string } {
  if (milestone.stage !== 'Awaiting homeowner review') {
    return {
      eligible: false,
      reason: `Not available while ${milestone.stage.toLowerCase()}`,
    };
  }
  if (inspection?.status !== 'Inspection passed') {
    return { eligible: false, reason: 'A passed inspection is required' };
  }
  if (concerns.some((c) => c.milestoneId === milestone.id)) {
    return { eligible: false, reason: 'An unresolved concern exists' };
  }
  return { eligible: true };
}

// Progress counts only milestones the payment partner confirmed as paid.
export function getProjectProgress(milestones: HomeownerMilestone[]) {
  const total = milestones.reduce((sum, m) => sum + m.amount, 0);
  if (total === 0) return null;
  const paid = milestones
    .filter((m) => m.stage === 'Paid')
    .reduce((sum, m) => sum + m.amount, 0);
  return Math.round((paid / total) * 100);
}
