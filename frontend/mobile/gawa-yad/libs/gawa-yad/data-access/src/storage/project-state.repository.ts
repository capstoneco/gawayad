import { Milestone, MILESTONES_SEED } from '@gawa-yad/gawa-yad/domain';

let inMemoryMilestones: Milestone[] = [...MILESTONES_SEED];

export const projectStateRepository = {
  getMilestones(): Milestone[] {
    return inMemoryMilestones;
  },
  approveMilestone(milestoneId: string): Milestone[] {
    inMemoryMilestones = inMemoryMilestones.map((m) =>
      m.id === milestoneId ? { ...m, status: 'Paid' } : m,
    );
    return inMemoryMilestones;
  },
};
