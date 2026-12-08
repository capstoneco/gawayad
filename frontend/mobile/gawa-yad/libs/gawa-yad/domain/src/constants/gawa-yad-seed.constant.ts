import { Contractor } from '../models/contractor.model';
import { Quotation } from '../models/quotation.model';
import type {
  HomeownerProject,
  ProjectState,
} from '../models/project-workflow.model';

// Sample data only: no ratings or review counts are invented. `verified`
// means GawaYad has confirmed screening for the contractor.
export const CONTRACTORS_SEED: Contractor[] = [
  {
    id: '1',
    name: 'ABC Builders',
    specialty: 'Residential',
    verified: true,
    experienceYears: 12,
    overview: 'Residential builder focused on single-family homes.',
    sampleProjects: ['Two-storey family home', 'Townhouse renovation'],
  },
  {
    id: '2',
    name: 'Prime Construction',
    specialty: 'Residential',
    verified: true,
    experienceYears: 8,
    overview: 'Residential builder for new homes and extensions.',
    sampleProjects: ['Bungalow with garage'],
  },
  {
    id: '3',
    name: 'SolidBuild Corp.',
    specialty: 'Commercial',
  },
];

const INCLUSIONS = ['Labor and supervision', 'Structural materials'];
const EXCLUSIONS = ['Furniture and appliances', 'Landscaping'];
const STAGES: [string, string][] = [
  ['Foundation', 'Excavation, footings and slab'],
  ['Structure', 'Columns, beams and floors'],
  ['Roofing', 'Roof framing and covering'],
  ['Finishing', 'Walls, ceilings and fixtures'],
  ['Turnover', 'Final cleanup and handover'],
];
const SHARES = [0.2, 0.4, 0.2, 0.15, 0.05];

function sampleQuotation(
  id: string,
  contractorId: string,
  amount: number,
  schedule: string,
): Quotation {
  return {
    id,
    contractorId,
    amount,
    schedule,
    scope: 'House construction per the project scope.',
    inclusions: INCLUSIONS,
    exclusions: EXCLUSIONS,
    milestones: STAGES.map(([title, description], i) => ({
      id: `${id}-m${i + 1}`,
      title,
      description,
      evidence: 'Dated site photos and inspection report',
      amount: amount * SHARES[i],
    })),
  };
}

// Sample quotations for the homeowner's shortlist (screened contractors only).
export const QUOTATIONS_SEED: Quotation[] = [
  sampleQuotation('q1', '1', 2950000, '16 weeks'),
  sampleQuotation('q2', '2', 3120000, '18 weeks'),
];

// Sample data only: replace with the project API when it exists.
export const PROJECT_SEED: HomeownerProject = {
  name: 'House Construction',
  type: 'Residential',
  contractorName: 'ABC Builders',
  scope: 'House construction per the project scope.',
  totalCost: 2950000,
  timelineWeeks: 16,
};

const photo = (seed: string) => `https://picsum.photos/seed/${seed}/600/400`;

export const PROJECT_STATE_SEED: ProjectState = {
  milestones: [
    {
      id: 'm1',
      title: 'Foundation',
      description: 'Excavation, footings and slab',
      dueDate: '2026-03-10',
      amount: 590000,
      stage: 'Paid',
    },
    {
      id: 'm2',
      title: 'Structure',
      description: 'Columns, beams and framing',
      dueDate: '2026-04-02',
      amount: 1180000,
      stage: 'Paid',
    },
    {
      id: 'm3',
      title: 'Roofing',
      description: 'Roof framing, sheets and waterproofing',
      dueDate: '2026-04-20',
      amount: 590000,
      stage: 'Awaiting homeowner review',
    },
    {
      id: 'm4',
      title: 'Finishing',
      description: 'Plaster, paint, tiles and fixtures',
      dueDate: '2026-05-15',
      amount: 442500,
      stage: 'Rework required',
    },
    {
      id: 'm5',
      title: 'Turnover',
      description: 'Final cleanup and handover',
      dueDate: '2026-05-30',
      amount: 147500,
      stage: 'Not started',
    },
  ],
  updates: [
    {
      id: 'u1',
      milestoneId: 'm3',
      description: 'Roof sheets installed and waterproofing applied.',
      submittedAt: '2026-04-18T09:30:00Z',
      photos: [photo('roof-1'), photo('roof-2')],
      documents: ['Roofing material receipts.pdf'],
      completionRequested: true,
    },
    {
      id: 'u2',
      milestoneId: 'm4',
      description: 'Plastering and first paint coat finished.',
      submittedAt: '2026-05-10T14:00:00Z',
      photos: [photo('finish-1')],
      documents: [],
      completionRequested: true,
    },
  ],
  inspections: [
    {
      milestoneId: 'm3',
      status: 'Inspection passed',
      date: '2026-04-19',
      inspector: 'GawaYad inspection team',
      checklist: [
        { item: 'Roof framing is secure', passed: true },
        { item: 'Waterproofing is complete', passed: true },
        { item: 'Gutters are connected', passed: true },
      ],
      photos: [photo('roof-inspect')],
      deficiencies: [],
      correctiveActions: [],
    },
    {
      milestoneId: 'm4',
      status: 'Deficiencies found',
      date: '2026-05-12',
      inspector: 'GawaYad inspection team',
      checklist: [
        { item: 'Walls are plastered evenly', passed: true },
        { item: 'Paint coverage is complete', passed: false },
        { item: 'Tiles are level', passed: false },
      ],
      photos: [photo('finish-inspect')],
      deficiencies: [
        'Uneven paint on the living room wall',
        'Loose floor tiles',
      ],
      correctiveActions: [
        'Repaint the affected wall',
        'Re-lay the loose tiles',
      ],
    },
  ],
  concerns: [],
};
