import type {
  ClosureState,
  FeedbackAnswers,
  PaymentStatus,
  PunchItem,
} from '../models/closure-workflow.model';
import type { HomeownerMilestone } from '../models/project-workflow.model';

export const PAYMENT_EXPLANATIONS: Record<PaymentStatus, string> = {
  'Awaiting Verification':
    'GawaYad has not yet verified this work. Nothing is due.',
  'Awaiting Homeowner Approval':
    'The work passed inspection. Your approval is needed before release.',
  'Approved for Release':
    'You approved this milestone. The payment partner has not confirmed payment yet.',
  'On Hold / Dispute':
    'A concern is open. Payment release stays on hold until GawaYad resolves it.',
  Paid: 'The payment partner confirmed this payment.',
};

// Paid is derived only from the partner-confirmed milestone stage.
export function getPaymentStatus(m: HomeownerMilestone): PaymentStatus {
  switch (m.stage) {
    case 'Paid':
      return 'Paid';
    case 'Approved for release':
      return 'Approved for Release';
    case 'On hold / dispute':
      return 'On Hold / Dispute';
    case 'Awaiting homeowner review':
      return 'Awaiting Homeowner Approval';
    default:
      return 'Awaiting Verification';
  }
}

export function getOutstandingPunchItems(items: PunchItem[]) {
  return items.filter((i) => i.status !== 'Resolved');
}

export const FEEDBACK_FIELDS = [
  { key: 'overall', label: 'Overall experience' },
  { key: 'contractor', label: 'Contractor experience' },
  { key: 'milestones', label: 'Clarity of project milestones' },
  { key: 'inspection', label: 'Inspection and approval experience' },
] as const;

export function validateFeedback(
  answers: Partial<FeedbackAnswers>,
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const { key, label } of FEEDBACK_FIELDS) {
    if (!answers[key]) errors[key] = `Rate your ${label.toLowerCase()}`;
  }
  return errors;
}

export function canGiveFeedback(c: ClosureState) {
  return c.closed && c.feedback === undefined;
}
