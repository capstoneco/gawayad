import type {
  ContractorProject,
  ContractorWorkspaceState,
  Opportunity,
} from '../models/contractor';

export const MAX_FILE_SIZE = 10 * 1024 * 1024;
export const MAX_EVIDENCE_FILES = 5;
export const SERVICE_AREAS = ['NCR', 'Central Luzon', 'CALABARZON'] as const;
export const DOCUMENT_KINDS = [
  'PCAB license',
  'DTI/SEC registration',
  'Government ID',
] as const;

const opportunity: Opportunity = {
  id: 'opp-house-renovation',
  title: 'Two-storey home renovation',
  projectType: 'Home renovation',
  location: 'Quezon City, NCR',
  schedule: 'Target start: 15 February 2027 · 20 weeks',
  budgetGuidance: '₱1,800,000–₱2,200,000',
  scope: [
    'Upgrade kitchen and two bathrooms',
    'Replace selected electrical and plumbing fixtures',
    'Repaint interior and repair roof drainage',
  ],
  attachment: {
    label: 'Demo scope brief (text)',
    href: '/demo-scope-brief.txt',
  },
};

const additionalOpportunity: Opportunity = {
  id: 'opp-pampanga-new-build',
  title: 'Single-storey family home build',
  projectType: 'New build',
  location: 'San Fernando, Pampanga · Central Luzon',
  schedule: 'Target start: 1 March 2027 · 28 weeks',
  budgetGuidance: '₱3,200,000–₱3,800,000',
  scope: [
    'Build the structural shell and roofing',
    'Install standard electrical and plumbing systems',
    'Complete interior and exterior finishes per brief',
  ],
  attachment: {
    label: 'Demo scope brief (text)',
    href: '/demo-new-build-scope.txt',
  },
};

function createActiveProject(): ContractorProject {
  return {
    id: 'project-sampaguita',
    title: 'Sampaguita family home',
    location: 'San Fernando, Pampanga · Central Luzon',
    status: 'Active',
    agreementHref: '/demo-signed-agreement.txt',
    scope: [
      'Build a 120 m² two-storey family home',
      'Concrete structure, roofing and standard interior finishes',
      'Approved contract value: ₱2,950,000 (demo figure)',
    ],
    milestones: [
      {
        id: 'milestone-foundation',
        title: 'Site preparation & foundation',
        dueDate: '2026-10-12',
        amount: 590000,
        status: 'Paid',
        requiredEvidence: ['Foundation progress photos', 'Work summary'],
        submissions: [
          {
            date: '2026-10-10',
            note: 'Foundation concrete pour and curing completed.',
            evidence: [
              {
                name: 'foundation-progress.jpg',
                size: 840000,
                type: 'image/jpeg',
              },
            ],
            status: 'Submitted',
          },
        ],
        inspections: [
          {
            date: '2026-10-11',
            checklist: [
              { item: 'Rebar placement matches scope', result: 'Pass' },
              { item: 'Concrete curing evidence recorded', result: 'Pass' },
            ],
            deficiency: '',
            correction: '',
            photos: [
              {
                name: 'foundation-inspection.jpg',
                size: 920000,
                type: 'image/jpeg',
              },
            ],
          },
        ],
        paidDate: '2026-10-13',
        confirmedAmount: 590000,
      },
      {
        id: 'milestone-structure',
        title: 'Structural framing',
        dueDate: '2026-12-20',
        amount: 885000,
        status: 'Awaiting homeowner review',
        requiredEvidence: ['Progress photos', 'Dated work summary'],
        submissions: [
          {
            date: '2026-12-05',
            note: 'Second-floor framing is complete; site cleanup is underway.',
            evidence: [
              {
                name: 'framing-progress-1.jpg',
                size: 1100000,
                type: 'image/jpeg',
              },
              {
                name: 'framing-progress-2.png',
                size: 980000,
                type: 'image/png',
              },
            ],
            status: 'Submitted',
          },
        ],
        inspections: [
          {
            date: '2026-12-06',
            checklist: [
              {
                item: 'Structural framing matches approved scope',
                result: 'Pass',
              },
              {
                item: 'Connection detail at stair landing',
                result: 'Needs correction',
              },
            ],
            deficiency: 'Add the specified bracket at the stair landing.',
            correction:
              'Install the bracket and attach a clear close-up photo.',
            photos: [
              {
                name: 'inspection-stair-landing.jpg',
                size: 870000,
                type: 'image/jpeg',
              },
            ],
          },
        ],
      },
      {
        id: 'milestone-finishes',
        title: 'Interior finishes',
        dueDate: '2027-02-10',
        amount: 1032500,
        status: 'Pending',
        requiredEvidence: ['Room-by-room progress photos', 'Work summary'],
        submissions: [],
        inspections: [],
      },
      {
        id: 'milestone-turnover',
        title: 'Final turnover',
        dueDate: '2027-03-15',
        amount: 442500,
        status: 'Pending',
        requiredEvidence: ['Final inspection record', 'Turnover checklist'],
        submissions: [],
        inspections: [],
      },
    ],
    finalInspection:
      'Final inspection is scheduled after all milestones are complete.',
    punchList: 'No final punch list has been issued.',
    turnover: 'Turnover package is not yet available.',
    feedbackEnabled: false,
  };
}

function createClosedProject(): ContractorProject {
  return {
    id: 'project-lilac',
    title: 'Lilac bungalow extension',
    location: 'Antipolo, Rizal · CALABARZON',
    status: 'Closed',
    agreementHref: '/demo-signed-agreement.txt',
    scope: [
      'Extend the living area by 24 m²',
      'Repair roof drainage and repaint façade',
    ],
    milestones: [
      {
        id: 'milestone-lilac-turnover',
        title: 'Final turnover',
        dueDate: '2026-08-20',
        amount: 420000,
        status: 'Paid',
        requiredEvidence: ['Final inspection record', 'Turnover checklist'],
        submissions: [
          {
            date: '2026-08-18',
            note: 'Final walkthrough and owner handover completed.',
            evidence: [
              {
                name: 'turnover-checklist.png',
                size: 640000,
                type: 'image/png',
              },
            ],
            status: 'Submitted',
          },
        ],
        inspections: [
          {
            date: '2026-08-19',
            checklist: [
              { item: 'Extension matches signed scope', result: 'Pass' },
              { item: 'Site cleared for turnover', result: 'Pass' },
            ],
            deficiency: 'Touch up paint at the north wall.',
            correction: 'Paint touch-up confirmed during final walkthrough.',
            photos: [
              {
                name: 'final-walkthrough.jpg',
                size: 760000,
                type: 'image/jpeg',
              },
            ],
          },
        ],
        paidDate: '2026-08-21',
        confirmedAmount: 420000,
      },
    ],
    finalInspection: 'Passed · 19 August 2026 · Mock inspector report',
    punchList: 'North wall paint touch-up completed and recorded.',
    turnover: 'Keys and care notes handed over · 20 August 2026 (demo record)',
    feedbackEnabled: true,
  };
}

export function createInitialState(): ContractorWorkspaceState {
  return {
    profile: {
      identity: {
        name: 'Mika Santos',
        email: 'mika.contractor@example.invalid',
        phone: '09175550132',
        city: 'Quezon City',
        role: 'contractor',
      },
      businessName: 'Santos Residential Works',
      yearsExperience: 12,
      serviceAreas: ['NCR', 'Central Luzon'],
      projectExamples: [
        {
          id: 'sample-1',
          description: 'Two-storey residence, structural and interior works',
          location: 'Quezon City, NCR',
          approximateValue: 2950000,
        },
      ],
      profileStatus: 'Complete',
    },
    screeningStatus: 'Pending review',
    screeningNote:
      'Your application is in the review queue. No action is needed.',
    screeningHistory: [
      {
        date: '2026-11-15',
        status: 'Pending review',
        note: 'Sample application received; review in progress.',
        documents: [
          {
            kind: 'PCAB license',
            name: 'sample-pcab-license.pdf',
            size: 530000,
            type: 'application/pdf',
          },
          {
            kind: 'DTI/SEC registration',
            name: 'sample-business-registration.jpg',
            size: 640000,
            type: 'image/jpeg',
          },
          {
            kind: 'Government ID',
            name: 'sample-government-id.png',
            size: 710000,
            type: 'image/png',
          },
        ],
      },
    ],
    opportunities: [opportunity, additionalOpportunity],
    quotes: [],
    projects: [createActiveProject(), createClosedProject()],
    scenario: 'Standard review',
  };
}

export function createDraftProfile(input: {
  name: string;
  email: string;
  phone: string;
  city: string;
}) {
  return {
    identity: { ...input, role: 'contractor' as const },
    businessName: '',
    yearsExperience: 0,
    serviceAreas: [],
    projectExamples: [],
    profileStatus: 'Draft' as const,
  };
}
