import {
  createDraftProfile,
  createInitialState,
  MAX_EVIDENCE_FILES,
  MAX_FILE_SIZE,
} from '../domain/constants/contractor-fixtures';
import type {
  ContractorProfile,
  ContractorProject,
  ContractorWorkspaceState,
  DemoScenario,
  DocumentKind,
  FileMetadata,
  ProjectExample,
  ScreeningDocument,
} from '../domain/models/contractor';

const REQUIRED_DOCUMENTS: readonly DocumentKind[] = [
  'PCAB license',
  'DTI/SEC registration',
  'Government ID',
];
const ACCEPTED_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const ACCEPTED_EXTENSIONS = /\.(pdf|jpe?g|png)$/i;

export class MockServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MockServiceError';
  }
}

function assertFile(file: FileMetadata) {
  if (!file.name || !ACCEPTED_EXTENSIONS.test(file.name)) {
    throw new MockServiceError('Choose a PDF, JPEG or PNG file.');
  }
  if (file.type && !ACCEPTED_TYPES.has(file.type)) {
    throw new MockServiceError(
      'The selected file type does not match an allowed format.',
    );
  }
  if (
    !Number.isFinite(file.size) ||
    file.size <= 0 ||
    file.size > MAX_FILE_SIZE
  ) {
    throw new MockServiceError(
      'Each file must be larger than 0 and no more than 10 MB.',
    );
  }
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function validateProgress(date: string, note: string, files: FileMetadata[]) {
  if (!note.trim()) throw new MockServiceError('Add a short progress summary.');
  if (!date || date > today()) {
    throw new MockServiceError(
      'Choose today or an earlier date for the evidence.',
    );
  }
  if (!files.length)
    throw new MockServiceError('Attach at least one progress photo.');
  if (files.length > MAX_EVIDENCE_FILES) {
    throw new MockServiceError(
      `Attach no more than ${MAX_EVIDENCE_FILES} progress photos.`,
    );
  }
  files.forEach(assertFile);
}

function validateProject(project: ContractorProject) {
  if (project.status !== 'Active') {
    throw new MockServiceError(
      'Completion requests are available only for active projects.',
    );
  }
}

export class ContractorMockService {
  private state = createInitialState();
  private unavailable = false;
  private readonly registeredEmails = new Set([
    'mika.contractor@example.invalid',
    'registered.contractor@example.invalid',
  ]);
  private readonly fixtureBase = createInitialState();

  private wait<T>(value: T): Promise<T> {
    return new Promise((resolve) => setTimeout(() => resolve(value), 80));
  }

  private async request<T>(value: T): Promise<T> {
    await this.wait(value);
    if (this.unavailable) {
      throw new MockServiceError(
        'The mock workspace is temporarily unavailable. Try again or choose another demo scenario.',
      );
    }
    return value;
  }

  private assertAvailable() {
    if (this.unavailable) {
      throw new MockServiceError(
        'The mock workspace is temporarily unavailable. Try again or choose another demo scenario.',
      );
    }
  }

  getSnapshot(): Promise<ContractorWorkspaceState> {
    return this.request(this.state);
  }

  async register(input: {
    name: string;
    email: string;
    phone: string;
    city: string;
  }): Promise<ContractorWorkspaceState> {
    this.assertAvailable();
    const email = input.email.trim().toLowerCase();
    if (this.registeredEmails.has(email)) {
      throw new MockServiceError(
        'This email is already registered in the demo. Try another email.',
      );
    }
    this.registeredEmails.add(email);
    this.state = {
      ...createInitialState(),
      profile: createDraftProfile({ ...input, email }),
      screeningStatus: 'Draft',
      screeningNote:
        'Complete your profile and submit the required documents for review.',
      screeningHistory: [],
    };
    return this.request(this.state);
  }

  async openDemoWorkspace(): Promise<ContractorWorkspaceState> {
    this.assertAvailable();
    this.state = createInitialState();
    return this.request(this.state);
  }

  async saveProfile(
    profile: ContractorProfile,
  ): Promise<ContractorWorkspaceState> {
    this.assertAvailable();
    if (!profile.businessName.trim()) {
      throw new MockServiceError('Enter your business name before saving.');
    }
    if (
      !Number.isInteger(profile.yearsExperience) ||
      profile.yearsExperience < 0 ||
      profile.yearsExperience > 80
    ) {
      throw new MockServiceError(
        'Years of experience must be between 0 and 80.',
      );
    }
    if (!profile.serviceAreas.length) {
      throw new MockServiceError('Choose at least one service area.');
    }
    const examples = profile.projectExamples.filter(
      (example) =>
        example.description.trim() ||
        example.location.trim() ||
        example.approximateValue,
    );
    for (const example of examples) {
      if (
        !example.description.trim() ||
        !example.location.trim() ||
        example.approximateValue <= 0
      ) {
        throw new MockServiceError(
          'Each project example needs a description, location and approximate value above zero.',
        );
      }
    }
    this.state = {
      ...this.state,
      profile: {
        ...profile,
        profileStatus: 'Complete',
        projectExamples: examples,
      },
    };
    return this.request(this.state);
  }

  async submitScreening(
    documents: ScreeningDocument[],
  ): Promise<ContractorWorkspaceState> {
    this.assertAvailable();
    if (
      !['Draft', 'More information required'].includes(
        this.state.screeningStatus,
      )
    ) {
      throw new MockServiceError(
        'Screening decisions are managed by GawaYad, not contractors.',
      );
    }
    const supplied = new Set(documents.map(({ kind }) => kind));
    const missing = REQUIRED_DOCUMENTS.filter((kind) => !supplied.has(kind));
    if (missing.length) {
      throw new MockServiceError(
        `Add the required documents: ${missing.join(', ')}.`,
      );
    }
    documents.forEach(assertFile);
    const entry = {
      date: today(),
      status: 'Pending review' as const,
      note: 'Documents submitted for GawaYad review.',
      documents: documents.map((document) => ({ ...document })),
    };
    this.state = {
      ...this.state,
      screeningStatus: 'Pending review',
      screeningNote: 'Your documents were submitted. GawaYad will review them.',
      screeningHistory: [...this.state.screeningHistory, entry],
    };
    return this.request(this.state);
  }

  async submitQuote(input: {
    opportunityId: string;
    price: number;
    inclusions: string;
    exclusions: string;
    startDate: string;
    endDate: string;
  }): Promise<ContractorWorkspaceState> {
    this.assertAvailable();
    if (
      !this.state.opportunities.some(({ id }) => id === input.opportunityId)
    ) {
      throw new MockServiceError('This opportunity is no longer available.');
    }
    if (
      this.state.quotes.some(
        (quote) => quote.opportunityId === input.opportunityId,
      )
    ) {
      throw new MockServiceError(
        'This opportunity already has a response. Submitted quotations cannot be revised.',
      );
    }
    if (!Number.isFinite(input.price) || input.price <= 0) {
      throw new MockServiceError('Enter a quotation price greater than zero.');
    }
    if (!input.inclusions.trim() || !input.exclusions.trim()) {
      throw new MockServiceError('Describe both inclusions and exclusions.');
    }
    if (!input.startDate || !input.endDate || input.endDate < input.startDate) {
      throw new MockServiceError(
        'Choose a valid schedule with an end date on or after the start date.',
      );
    }
    this.state = {
      ...this.state,
      quotes: [
        ...this.state.quotes.filter(
          (quote) => quote.opportunityId !== input.opportunityId,
        ),
        { ...input, status: 'Submitted' },
      ],
    };
    return this.request(this.state);
  }

  async declineOpportunity(
    opportunityId: string,
  ): Promise<ContractorWorkspaceState> {
    this.assertAvailable();
    if (!this.state.opportunities.some(({ id }) => id === opportunityId)) {
      throw new MockServiceError('This opportunity is no longer available.');
    }
    if (
      this.state.quotes.some((quote) => quote.opportunityId === opportunityId)
    ) {
      throw new MockServiceError('This opportunity already has a response.');
    }
    this.state = {
      ...this.state,
      quotes: [
        ...this.state.quotes.filter(
          (quote) => quote.opportunityId !== opportunityId,
        ),
        {
          opportunityId,
          status: 'Declined',
          price: 0,
          inclusions: '',
          exclusions: '',
          startDate: '',
          endDate: '',
        },
      ],
    };
    return this.request(this.state);
  }

  async submitProgress(
    projectId: string,
    milestoneId: string,
    input: { note: string; date: string; evidence: FileMetadata[] },
  ): Promise<ContractorWorkspaceState> {
    this.assertAvailable();
    const project = this.project(projectId);
    validateProject(project);
    const milestone = project.milestones.find(({ id }) => id === milestoneId);
    if (
      !milestone ||
      milestone.status === 'Paid' ||
      milestone.status !== 'Pending'
    ) {
      throw new MockServiceError(
        'This milestone is not eligible for a completion request.',
      );
    }
    validateProgress(input.date, input.note, input.evidence);
    const submission = {
      ...input,
      evidence: input.evidence.map((file) => ({ ...file })),
      status: 'Submitted' as const,
    };
    this.updateProject(projectId, {
      ...project,
      milestones: project.milestones.map((entry) =>
        entry.id === milestoneId
          ? {
              ...entry,
              status: 'Awaiting homeowner review',
              submissions: [...entry.submissions, submission],
            }
          : entry,
      ),
    });
    return this.request(this.state);
  }

  async submitCorrection(
    projectId: string,
    milestoneId: string,
    input: { note: string; date: string; evidence: FileMetadata[] },
  ): Promise<ContractorWorkspaceState> {
    this.assertAvailable();
    const project = this.project(projectId);
    validateProject(project);
    const milestone = project.milestones.find(({ id }) => id === milestoneId);
    if (!milestone || milestone.status !== 'Rework required') {
      throw new MockServiceError(
        'Correction evidence is available only when rework is required.',
      );
    }
    validateProgress(input.date, input.note, input.evidence);
    const submission = {
      ...input,
      evidence: input.evidence.map((file) => ({ ...file })),
      status: 'Submitted' as const,
    };
    this.updateProject(projectId, {
      ...project,
      milestones: project.milestones.map((entry) =>
        entry.id === milestoneId
          ? {
              ...entry,
              status: 'Reinspection requested',
              submissions: [...entry.submissions, submission],
            }
          : entry,
      ),
    });
    return this.request(this.state);
  }

  async submitFeedback(
    projectId: string,
    input: { rating: number; comments: string },
  ): Promise<ContractorWorkspaceState> {
    this.assertAvailable();
    const project = this.project(projectId);
    if (project.status !== 'Closed' || !project.feedbackEnabled) {
      throw new MockServiceError(
        'Feedback is available only for an enabled closed project.',
      );
    }
    if (project.feedback)
      throw new MockServiceError(
        'Feedback has already been submitted for this project.',
      );
    if (
      !Number.isInteger(input.rating) ||
      input.rating < 1 ||
      input.rating > 5 ||
      !input.comments.trim()
    ) {
      throw new MockServiceError(
        'Choose a rating from 1 to 5 and write a short comment.',
      );
    }
    this.updateProject(projectId, {
      ...project,
      feedback: { ...input, date: today() },
    });
    return this.request(this.state);
  }

  async setScenario(scenario: DemoScenario): Promise<ContractorWorkspaceState> {
    const base = this.fixtureBase;
    let next = { ...this.state, scenario };
    if (scenario !== 'Service unavailable') this.unavailable = false;
    if (scenario === 'More information requested') {
      const previousHistory = this.state.screeningHistory;
      const lastDocuments = previousHistory[previousHistory.length - 1]
        ?.documents ?? [
        {
          kind: 'PCAB license' as const,
          name: 'pcab-license.pdf',
          size: 530000,
          type: 'application/pdf',
        },
      ];
      const earlierHistory = previousHistory.length
        ? previousHistory
        : [
            {
              date: '2026-11-17',
              status: 'Pending review' as const,
              note: 'Initial application received.',
              documents: lastDocuments,
            },
          ];
      next = {
        ...next,
        screeningStatus: 'More information required',
        screeningNote:
          'Please upload a clearer government ID and resubmit for review.',
        screeningHistory: [
          ...earlierHistory,
          ...(earlierHistory.some(
            (entry) => entry.status === 'More information required',
          )
            ? []
            : [
                {
                  date: '2026-11-18',
                  status: 'More information required' as const,
                  note: 'Please upload a clearer government ID and resubmit for review.',
                  documents: lastDocuments,
                },
              ]),
        ],
      };
    } else if (scenario === 'Screened' || scenario === 'Rejected') {
      const screened = scenario === 'Screened';
      next = {
        ...next,
        screeningStatus: screened ? 'Screened by GawaYad' : 'Rejected',
        screeningNote: screened
          ? 'GawaYad screening is complete. This demo badge does not publish your profile.'
          : 'The sample screening was not approved. Contact GawaYad support for next steps.',
      };
    } else if (scenario === 'Opportunity unavailable') {
      next = { ...next, opportunities: [] };
    } else if (scenario === 'Project awaiting setup') {
      next = {
        ...next,
        projects: base.projects.map((project) =>
          project.id === 'project-sampaguita'
            ? { ...project, status: 'Awaiting setup' }
            : project,
        ),
      };
    } else if (scenario === 'Rework required') {
      next = {
        ...next,
        projects: base.projects.map((project) =>
          project.id === 'project-sampaguita'
            ? {
                ...project,
                milestones: project.milestones.map((milestone) =>
                  milestone.id === 'milestone-structure'
                    ? { ...milestone, status: 'Rework required' }
                    : milestone,
                ),
              }
            : project,
        ),
      };
    } else if (
      scenario === 'Approved for release' ||
      scenario === 'Paid milestone'
    ) {
      next = {
        ...next,
        projects: base.projects.map((project) =>
          project.id === 'project-sampaguita'
            ? {
                ...project,
                milestones: project.milestones.map((milestone) =>
                  milestone.id === 'milestone-structure'
                    ? {
                        ...milestone,
                        status:
                          scenario === 'Approved for release'
                            ? 'Approved for release'
                            : 'Paid',
                        paidDate:
                          scenario === 'Paid milestone'
                            ? '2026-12-07'
                            : undefined,
                        confirmedAmount:
                          scenario === 'Paid milestone'
                            ? milestone.amount
                            : undefined,
                      }
                    : milestone,
                ),
              }
            : project,
        ),
      };
    } else if (scenario === 'Payment on hold') {
      next = {
        ...next,
        projects: base.projects.map((project) =>
          project.id === 'project-sampaguita'
            ? {
                ...project,
                milestones: project.milestones.map((milestone) =>
                  milestone.id === 'milestone-structure'
                    ? { ...milestone, status: 'On hold / dispute' }
                    : milestone,
                ),
              }
            : project,
        ),
      };
    } else if (scenario === 'Standard review') {
      next = {
        ...next,
        screeningStatus: 'Pending review',
        screeningNote:
          'Your application is in the review queue. No action is needed.',
        screeningHistory: base.screeningHistory,
        opportunities: base.opportunities,
        projects: base.projects,
      };
    } else if (scenario === 'Draft application') {
      next = {
        ...next,
        screeningStatus: 'Draft',
        screeningNote:
          'Complete your profile and submit the required documents for review.',
        screeningHistory: [],
        opportunities: base.opportunities,
        projects: base.projects,
      };
    } else {
      this.unavailable = true;
    }
    this.state = next;
    return this.wait(this.state);
  }

  private project(id: string): ContractorProject {
    const project = this.state.projects.find((entry) => entry.id === id);
    if (!project)
      throw new MockServiceError('Project not found in this demo workspace.');
    return project;
  }

  private updateProject(id: string, updated: ContractorProject) {
    this.state = {
      ...this.state,
      projects: this.state.projects.map((project) =>
        project.id === id ? updated : project,
      ),
    };
  }
}

export function validateSelectedFiles(files: FileMetadata[]): string {
  try {
    if (files.length > MAX_EVIDENCE_FILES) {
      throw new MockServiceError(
        `Choose no more than ${MAX_EVIDENCE_FILES} files at a time.`,
      );
    }
    files.forEach(assertFile);
    return '';
  } catch (error) {
    return error instanceof Error
      ? error.message
      : 'The selected file is invalid.';
  }
}

export function newProjectExample(): ProjectExample {
  return {
    id: `example-${Date.now()}`,
    description: '',
    location: '',
    approximateValue: 0,
  };
}

export function asFileMetadata(file: File): FileMetadata {
  return { name: file.name, size: file.size, type: file.type };
}
