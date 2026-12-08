import {
  Concern,
  PROJECT_STATE_SEED,
  ProjectState,
  WorkflowResult,
  canTransition,
  getApprovalEligibility,
} from '@gawa-yad/gawa-yad/domain';

// In-memory stand-in for the project API. It enforces the same rules the
// backend must: invalid transitions are rejected, never silently applied.
let state: ProjectState = PROJECT_STATE_SEED;

function setStage(
  milestoneId: string,
  to: 'Approved for release' | 'On hold / dispute',
): WorkflowResult {
  const milestone = state.milestones.find((m) => m.id === milestoneId);
  if (!milestone) return { ok: false, error: 'Milestone not found' };
  if (!canTransition(milestone.stage, to)) {
    return { ok: false, error: `Cannot move from ${milestone.stage} to ${to}` };
  }
  state = {
    ...state,
    milestones: state.milestones.map((m) =>
      m.id === milestoneId ? { ...m, stage: to } : m,
    ),
  };
  return { ok: true, state };
}

export const projectStateRepository = {
  getState(): ProjectState {
    return state;
  },
  reset() {
    state = PROJECT_STATE_SEED;
  },
  // Approval never marks a milestone Paid; only the payment partner does.
  approveMilestone(milestoneId: string): WorkflowResult {
    const milestone = state.milestones.find((m) => m.id === milestoneId);
    if (!milestone) return { ok: false, error: 'Milestone not found' };
    const { eligible, reason } = getApprovalEligibility(
      milestone,
      state.inspections.find((i) => i.milestoneId === milestoneId),
      state.concerns,
    );
    if (!eligible) return { ok: false, error: reason ?? 'Not eligible' };
    return setStage(milestoneId, 'Approved for release');
  },
  raiseConcern(
    milestoneId: string,
    description: string,
    photos: string[] = [],
  ): WorkflowResult {
    const text = description.trim();
    if (!text) return { ok: false, error: 'Describe your concern' };
    if (state.concerns.some((c) => c.milestoneId === milestoneId)) {
      return { ok: false, error: 'A concern was already submitted' };
    }
    const result = setStage(milestoneId, 'On hold / dispute');
    if (!result.ok) return result;
    const concern: Concern = {
      milestoneId,
      description: text,
      photos,
      submittedAt: new Date().toISOString(),
    };
    state = { ...state, concerns: [...state.concerns, concern] };
    return { ok: true, state };
  },
};
