import {
  createInitialState,
  MAX_EVIDENCE_FILES,
  MAX_FILE_SIZE,
} from '../domain/constants/contractor-fixtures';
import { ContractorMockService } from './mock-service';
import type { ScreeningDocument } from '../domain/models/contractor';

const VALID_DOCUMENTS: ScreeningDocument[] = [
  {
    kind: 'PCAB license',
    name: 'pcab.pdf',
    size: 1200,
    type: 'application/pdf',
  },
  {
    kind: 'DTI/SEC registration',
    name: 'business.jpg',
    size: 2300,
    type: 'image/jpeg',
  },
  {
    kind: 'Government ID',
    name: 'identity.png',
    size: 1800,
    type: 'image/png',
  },
];
const VALID_EVIDENCE = [
  { name: 'progress.jpg', size: 1024, type: 'image/jpeg' },
];

describe('ContractorMockService', () => {
  it('creates an in-memory Draft profile, rejects duplicate emails and never receives a password', async () => {
    const service = new ContractorMockService();
    const profile = await service.register({
      name: 'Demo Builder',
      email: 'new.builder@example.invalid',
      phone: '09175550132',
      city: 'Quezon City',
    });
    expect(profile.profile.profileStatus).toBe('Draft');
    expect(profile.screeningStatus).toBe('Draft');
    expect(profile.profile.identity.email).toBe('new.builder@example.invalid');
    await expect(
      service.register({
        name: 'Duplicate Builder',
        email: 'NEW.BUILDER@example.invalid',
        phone: '09175550132',
        city: 'Quezon City',
      }),
    ).rejects.toThrow(/already registered/i);
    expect(JSON.stringify(profile)).not.toContain('password');
  });

  it('validates profile fields and saves contact, business, service areas and examples', async () => {
    const service = new ContractorMockService();
    const initial = createInitialState().profile;
    await expect(
      service.saveProfile({ ...initial, businessName: '' }),
    ).rejects.toThrow(/business name/i);
    await expect(
      service.saveProfile({ ...initial, yearsExperience: 81 }),
    ).rejects.toThrow(/between 0 and 80/i);
    await expect(
      service.saveProfile({ ...initial, serviceAreas: [] }),
    ).rejects.toThrow(/service area/i);
    await expect(
      service.saveProfile({
        ...initial,
        projectExamples: [
          {
            id: 'bad',
            description: 'Room extension',
            location: '',
            approximateValue: 20,
          },
        ],
      }),
    ).rejects.toThrow(/each project example/i);

    const saved = await service.saveProfile({
      ...initial,
      businessName: 'Demo Residential Works',
      yearsExperience: 8,
      serviceAreas: ['NCR'],
      projectExamples: [
        {
          id: 'valid',
          description: 'Kitchen renovation',
          location: 'NCR',
          approximateValue: 350000,
        },
        { id: 'blank', description: '', location: '', approximateValue: 0 },
      ],
    });
    expect(saved.profile.profileStatus).toBe('Complete');
    expect(saved.profile.projectExamples).toHaveLength(1);
    expect(saved.profile.businessName).toBe('Demo Residential Works');
  });

  it('requires all screening evidence, validates formats and resubmits with retained history', async () => {
    const service = new ContractorMockService();
    await service.setScenario('Draft application');
    await expect(service.submitScreening([])).rejects.toThrow(
      /required documents/i,
    );
    await expect(
      service.submitScreening([
        ...VALID_DOCUMENTS.slice(0, 2),
        {
          kind: 'Government ID',
          name: 'id.exe',
          size: 100,
          type: 'application/octet-stream',
        },
      ]),
    ).rejects.toThrow(/PDF, JPEG or PNG/i);
    await expect(
      service.submitScreening([
        ...VALID_DOCUMENTS.slice(0, 2),
        {
          kind: 'Government ID',
          name: 'id.pdf',
          size: MAX_FILE_SIZE + 1,
          type: 'application/pdf',
        },
      ]),
    ).rejects.toThrow(/no more than 10 MB/i);
    await service.submitScreening(VALID_DOCUMENTS);
    expect((await service.getSnapshot()).screeningStatus).toBe(
      'Pending review',
    );

    await service.setScenario('More information requested');
    const updated = await service.submitScreening(VALID_DOCUMENTS);
    expect(updated.screeningStatus).toBe('Pending review');
    expect(updated.screeningHistory).toHaveLength(3);
    expect(updated.screeningHistory[0].status).toBe('Pending review');
    expect(updated.screeningHistory[1].status).toBe(
      'More information required',
    );
    expect(updated.screeningHistory[2].documents).toHaveLength(3);
    await expect(service.submitScreening(VALID_DOCUMENTS)).rejects.toThrow(
      /decisions are managed/i,
    );
  });

  it.each([
    ['Screened', 'Screened by GawaYad'],
    ['Rejected', 'Rejected'],
  ] as const)(
    'shows externally controlled screening status %s',
    async (scenario, status) => {
      const service = new ContractorMockService();
      const state = await service.setScenario(scenario);
      expect(state.screeningStatus).toBe(status);
      expect(state.screeningNote).toBeTruthy();
    },
  );

  it('submits one valid quotation, disallows revisions and records a distinct decline', async () => {
    const service = new ContractorMockService();
    const quotation = {
      opportunityId: 'opp-house-renovation',
      price: 1800000,
      inclusions: 'Kitchen and bathroom upgrades',
      exclusions: 'Loose furniture',
      startDate: '2027-02-15',
      endDate: '2027-07-15',
    };
    await expect(
      service.submitQuote({ ...quotation, price: Number.NaN }),
    ).rejects.toThrow(/greater than zero/i);
    await expect(
      service.submitQuote({ ...quotation, inclusions: ' ' }),
    ).rejects.toThrow(/inclusions and exclusions/i);
    await expect(
      service.submitQuote({ ...quotation, endDate: '2027-01-01' }),
    ).rejects.toThrow(/valid schedule/i);
    const submitted = await service.submitQuote(quotation);
    expect(submitted.quotes[0]).toMatchObject({
      status: 'Submitted',
      price: 1800000,
    });
    await expect(service.submitQuote(quotation)).rejects.toThrow(
      /cannot be revised/i,
    );
    await expect(
      service.declineOpportunity(quotation.opportunityId),
    ).rejects.toThrow(/already has a response/i);

    const decline = new ContractorMockService();
    expect(
      (await decline.declineOpportunity(quotation.opportunityId)).quotes[0]
        .status,
    ).toBe('Declined');
  });

  it('limits opportunities to shortlist fixtures and represents unavailable/empty states', async () => {
    const service = new ContractorMockService();
    expect((await service.getSnapshot()).opportunities).toHaveLength(2);
    expect(
      (await service.setScenario('Opportunity unavailable')).opportunities,
    ).toHaveLength(0);
    await expect(
      service.submitQuote({
        opportunityId: 'not-shortlisted',
        price: 100,
        inclusions: 'work',
        exclusions: 'none',
        startDate: '2027-01-01',
        endDate: '2027-02-01',
      }),
    ).rejects.toThrow(/no longer available/i);
    expect(
      (await service.setScenario('Standard review')).opportunities,
    ).toHaveLength(2);
  });

  it('submits dated active milestone evidence and rejects invalid, future or ineligible requests', async () => {
    const service = new ContractorMockService();
    const input = {
      note: 'Interior work ready for review.',
      date: '2026-12-01',
      evidence: VALID_EVIDENCE,
    };
    await expect(
      service.submitProgress('project-sampaguita', 'milestone-finishes', {
        ...input,
        note: '',
      }),
    ).rejects.toThrow(/progress summary/i);
    await expect(
      service.submitProgress('project-sampaguita', 'milestone-finishes', {
        ...input,
        date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      }),
    ).rejects.toThrow(/today or an earlier date/i);
    await expect(
      service.submitProgress('project-sampaguita', 'milestone-finishes', {
        ...input,
        evidence: [],
      }),
    ).rejects.toThrow(/at least one progress photo/i);
    await expect(
      service.submitProgress('project-sampaguita', 'milestone-finishes', {
        ...input,
        evidence: Array.from(
          { length: MAX_EVIDENCE_FILES + 1 },
          (_, index) => ({
            ...VALID_EVIDENCE[0],
            name: `progress-${index}.jpg`,
          }),
        ),
      }),
    ).rejects.toThrow(/no more than 5 progress photos/i);
    await expect(
      service.submitProgress(
        'project-sampaguita',
        'milestone-foundation',
        input,
      ),
    ).rejects.toThrow(/not eligible/i);

    const result = await service.submitProgress(
      'project-sampaguita',
      'milestone-finishes',
      input,
    );
    const milestone = result.projects[0].milestones.find(
      ({ id }) => id === 'milestone-finishes',
    );
    expect(milestone?.status).toBe('Awaiting homeowner review');
    expect(milestone?.submissions).toHaveLength(1);
    expect(milestone?.submissions[0].evidence[0].name).toBe('progress.jpg');
    await expect(
      service.submitProgress('project-sampaguita', 'milestone-finishes', input),
    ).rejects.toThrow(/not eligible/i);
  });

  it('blocks completion for projects awaiting setup and provides read-only paid records', async () => {
    const service = new ContractorMockService();
    await service.setScenario('Project awaiting setup');
    await expect(
      service.submitProgress('project-sampaguita', 'milestone-finishes', {
        note: 'Done',
        date: '2026-12-01',
        evidence: VALID_EVIDENCE,
      }),
    ).rejects.toThrow(/only for active projects/i);
    const paid = await service.setScenario('Paid milestone');
    const milestone = paid.projects[0].milestones.find(
      ({ id }) => id === 'milestone-structure',
    );
    expect(milestone).toMatchObject({
      status: 'Paid',
      confirmedAmount: 885000,
      paidDate: '2026-12-07',
    });
  });

  it('retains inspection history and permits corrections only when rework is required', async () => {
    const service = new ContractorMockService();
    const evidence = {
      note: 'Installed the required stair bracket.',
      date: '2026-12-07',
      evidence: VALID_EVIDENCE,
    };
    await expect(
      service.submitCorrection(
        'project-sampaguita',
        'milestone-structure',
        evidence,
      ),
    ).rejects.toThrow(/only when rework is required/i);
    await service.setScenario('Rework required');
    const corrected = await service.submitCorrection(
      'project-sampaguita',
      'milestone-structure',
      evidence,
    );
    const milestone = corrected.projects[0].milestones.find(
      ({ id }) => id === 'milestone-structure',
    );
    expect(milestone?.status).toBe('Reinspection requested');
    expect(milestone?.inspections).toHaveLength(1);
    expect(milestone?.submissions).toHaveLength(2);
    await expect(
      service.submitCorrection(
        'project-sampaguita',
        'milestone-structure',
        evidence,
      ),
    ).rejects.toThrow(/only when rework is required/i);
  });

  it('shows external payment statuses without contractor transition methods', async () => {
    const service = new ContractorMockService();
    const held = await service.setScenario('Payment on hold');
    expect(
      held.projects[0].milestones.find(({ id }) => id === 'milestone-structure')
        ?.status,
    ).toBe('On hold / dispute');
    const approved = await service.setScenario('Approved for release');
    expect(
      approved.projects[0].milestones.find(
        ({ id }) => id === 'milestone-structure',
      )?.status,
    ).toBe('Approved for release');
  });

  it('validates private feedback, allows it only once for an enabled closed project', async () => {
    const service = new ContractorMockService();
    await expect(
      service.submitFeedback('project-sampaguita', {
        rating: 5,
        comments: 'Good work.',
      }),
    ).rejects.toThrow(/enabled closed project/i);
    await expect(
      service.submitFeedback('project-lilac', { rating: 6, comments: '' }),
    ).rejects.toThrow(/rating from 1 to 5/i);
    const saved = await service.submitFeedback('project-lilac', {
      rating: 5,
      comments: 'Clear handover and careful finish.',
    });
    expect(saved.projects[1].feedback).toMatchObject({
      rating: 5,
      comments: 'Clear handover and careful finish.',
    });
    await expect(
      service.submitFeedback('project-lilac', { rating: 4, comments: 'Again' }),
    ).rejects.toThrow(/already been submitted/i);
  });

  it('surfaces deterministic mock-service outages without changing profile data', async () => {
    const service = new ContractorMockService();
    await service.setScenario('Service unavailable');
    await expect(service.getSnapshot()).rejects.toThrow(
      /temporarily unavailable/i,
    );
    await expect(
      service.saveProfile({
        ...createInitialState().profile,
        businessName: 'Must not save',
      }),
    ).rejects.toThrow(/temporarily unavailable/i);
    await service.setScenario('Standard review');
    expect((await service.getSnapshot()).profile.businessName).toBe(
      'Santos Residential Works',
    );
  });
});
