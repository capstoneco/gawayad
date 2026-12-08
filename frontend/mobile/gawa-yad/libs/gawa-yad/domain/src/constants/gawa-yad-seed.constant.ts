import { Contractor } from '../models/contractor.model';
import { Milestone } from '../models/contractor-workflow.model';
import { ProjectSummary } from '../models/milestone.model';

export const CONTRACTORS_SEED: Contractor[] = [
  {
    id: '1',
    name: 'ABC Builders',
    rating: '4.9',
    reviews: 128,
    specialty: 'Residential',
    projects: 42,
    onTimeRate: '98%',
  },
  {
    id: '2',
    name: 'Prime Construction',
    rating: '4.8',
    reviews: 96,
    specialty: 'Residential',
    projects: 31,
    onTimeRate: '95%',
  },
  {
    id: '3',
    name: 'SolidBuild Corp.',
    rating: '4.8',
    reviews: 74,
    specialty: 'Commercial',
    projects: 27,
    onTimeRate: '96%',
  },
];

export const PROJECT_SEED: ProjectSummary = {
  title: 'House Construction',
  totalCost: 2950000,
  timelineWeeks: 16,
  progressPercent: 62,
};

export const MILESTONES_SEED: Milestone[] = [
  {
    id: 'm1',
    title: 'Foundation',
    dueDate: '2026-03-10',
    amount: 590000,
    status: 'Paid',
  },
  {
    id: 'm2',
    title: 'Structure',
    dueDate: '2026-04-02',
    amount: 1180000,
    status: 'Paid',
  },
  {
    id: 'm3',
    title: 'Roofing',
    dueDate: '2026-04-20',
    amount: 590000,
    status: 'Awaiting homeowner review',
  },
  {
    id: 'm4',
    title: 'Finishing',
    dueDate: '2026-05-15',
    amount: 442500,
    status: 'Pending',
  },
  {
    id: 'm5',
    title: 'Turnover',
    dueDate: '2026-05-30',
    amount: 147500,
    status: 'Pending',
  },
];
