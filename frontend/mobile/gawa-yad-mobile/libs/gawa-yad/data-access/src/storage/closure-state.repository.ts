import {
  ACTIVITY_SEED,
  ActivityEvent,
  CLOSURE_SEED,
  ClosureState,
  FeedbackAnswers,
  FeedbackResult,
  canGiveFeedback,
  validateFeedback,
} from '@gawa-yad/gawa-yad/domain';

// In-memory stand-in for the closure and activity APIs. Closing a project and
// recording payments belong to GawaYad and the payment partner, so only
// feedback and read-marking are writable here.
let closure: ClosureState = CLOSURE_SEED;
let activity: ActivityEvent[] = ACTIVITY_SEED;

export const closureStateRepository = {
  getClosure(): ClosureState {
    return closure;
  },
  getActivity(): ActivityEvent[] {
    return activity;
  },
  reset(next: ClosureState = CLOSURE_SEED) {
    closure = next;
    activity = ACTIVITY_SEED;
  },
  markRead(id: string): ActivityEvent[] {
    activity = activity.map((a) => (a.id === id ? { ...a, read: true } : a));
    return activity;
  },
  submitFeedback(answers: Partial<FeedbackAnswers>): FeedbackResult {
    if (!closure.closed) {
      return { ok: false, error: 'Feedback opens after project closure' };
    }
    if (!canGiveFeedback(closure)) {
      return { ok: false, error: 'Feedback was already submitted' };
    }
    if (Object.keys(validateFeedback(answers)).length > 0) {
      return { ok: false, error: 'Complete all ratings' };
    }
    const comments = answers.comments?.trim();
    closure = {
      ...closure,
      feedback: {
        ...(answers as FeedbackAnswers),
        comments: comments || undefined,
      },
    };
    return { ok: true };
  },
};
