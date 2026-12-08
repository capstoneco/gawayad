import { fireEvent, render, screen, within } from '@testing-library/react';
import { createInitialState } from '../../domain/constants/contractor-fixtures';
import { InspectionsScreen } from './inspections-screen';
import type {
  MilestoneStatus,
  ProjectStatus,
} from '../../domain/models/contractor';

function setup() {
  const workspace = createInitialState();
  const props = {
    workspace,
    projectId: workspace.projects[0].id,
    setProjectId: jest.fn(),
    busy: false,
    feedback: '',
    onCorrection: jest.fn(),
  };
  return { ...props, ...render(<InspectionsScreen {...props} />) };
}
function card(title = 'Structural framing') {
  return within(screen.getByRole('article', { name: title }));
}

it('CTR-FE-09: renders compact, numbered milestones with canonical statuses and read-only authority', () => {
  setup();
  expect(document.activeElement).toBe(
    screen.getByRole('heading', { level: 1, name: 'Inspections' }),
  );
  expect(
    screen.getByRole('heading', { level: 2, name: 'Sampaguita family home' }),
  ).toBeTruthy();
  expect(
    within(
      screen.getByRole('list', { name: 'Project milestones' }),
    ).getAllByRole('listitem'),
  ).toHaveLength(4);
  expect(card().getByText('Awaiting homeowner review')).toBeTruthy();
  expect(card().getByText('₱885,000')).toBeTruthy();
  expect(card().getByText('2026-12-20')).toBeTruthy();
  expect(
    card().getByText('Add the specified bracket at the stair landing.'),
  ).toBeTruthy();
  expect(
    screen.getByText(/Only the inspector can record a pass/i),
  ).toBeTruthy();
  expect(
    screen.queryByRole('button', {
      name: /approve|clear dispute|mark paid|edit project plan/i,
    }),
  ).toBeNull();
  expect(screen.queryByText(/locked|escrow|dual-tier/i)).toBeNull();
});

it('CTR-FE-09: opens report and evidence history on demand without losing older records', () => {
  const { workspace, rerender, ...props } = setup();
  const milestone = workspace.projects[0].milestones[1];
  milestone.inspections.push({
    date: '2026-12-07',
    checklist: [{ item: 'Bracket follow-up', result: 'Needs correction' }],
    deficiency: 'Closer photograph needed.',
    correction: 'Show the bracket bolts.',
    photos: [{ name: 'follow-up.png', size: 1000, type: 'image/png' }],
  });
  rerender(<InspectionsScreen {...props} workspace={workspace} />);
  expect(screen.queryByText('inspection-stair-landing.jpg')).toBeNull();
  expect(screen.queryByText(/Second-floor framing is complete/)).toBeNull();
  const history = card().getByRole('button', {
    name: 'Reports & history for Structural framing',
  });
  fireEvent.click(history);
  expect(history.getAttribute('aria-expanded')).toBe('true');
  const panel = screen.getByRole('region', {
    name: 'Reports & history for Structural framing',
  });
  expect(
    within(panel).getByText('Connection detail at stair landing:'),
  ).toBeTruthy();
  expect(within(panel).getByText('Bracket follow-up:')).toBeTruthy();
  expect(within(panel).getByText('inspection-stair-landing.jpg')).toBeTruthy();
  expect(within(panel).getByText('follow-up.png')).toBeTruthy();
  expect(
    within(panel).getByText(/Second-floor framing is complete/),
  ).toBeTruthy();
  expect(within(panel).getByText('framing-progress-1.jpg')).toBeTruthy();
  fireEvent.click(history);
  expect(
    screen.queryByRole('region', {
      name: 'Reports & history for Structural framing',
    }),
  ).toBeNull();
});

it('CTR-FE-09: opens a focused correction form only when requested, validates files and forwards evidence', () => {
  const { workspace, rerender, onCorrection, ...props } = setup();
  workspace.projects[0].milestones[1].status = 'Rework required';
  rerender(
    <InspectionsScreen
      {...props}
      onCorrection={onCorrection}
      workspace={workspace}
    />,
  );
  expect(screen.queryByRole('textbox')).toBeNull();
  fireEvent.click(
    card().getByRole('button', {
      name: 'Add corrections for Structural framing',
    }),
  );
  const summary = screen.getByLabelText(
    /Correction summary for Structural framing/i,
  );
  expect(document.activeElement).toBe(summary);
  fireEvent.change(summary, { target: { value: 'Bracket fitted.' } });
  const files = screen.getByLabelText(
    /Correction photos for Structural framing/i,
  );
  fireEvent.change(files, {
    target: {
      files: [
        new File(['bad'], 'invalid.exe', { type: 'application/octet-stream' }),
      ],
    },
  });
  expect(screen.getByText('Choose a PDF, JPEG or PNG file.')).toBeTruthy();
  fireEvent.change(files, {
    target: {
      files: [new File(['photo'], 'corrected.jpg', { type: 'image/jpeg' })],
    },
  });
  expect(screen.getByText('corrected.jpg')).toBeTruthy();
  fireEvent.click(
    screen.getByRole('button', { name: 'Confirm reinspection request' }),
  );
  expect(onCorrection).toHaveBeenCalledWith(
    'project-sampaguita',
    'milestone-structure',
    expect.objectContaining({
      note: 'Bracket fitted.',
      evidence: [{ name: 'corrected.jpg', size: 5, type: 'image/jpeg' }],
    }),
  );
  rerender(
    <InspectionsScreen
      {...props}
      onCorrection={onCorrection}
      workspace={workspace}
      busy
    />,
  );
  expect(
    (
      screen.getByRole('button', {
        name: 'Confirm reinspection request',
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true);
  workspace.projects[0].milestones[1].status = 'Reinspection requested';
  rerender(
    <InspectionsScreen
      {...props}
      onCorrection={onCorrection}
      workspace={workspace}
    />,
  );
  expect(screen.queryByRole('textbox')).toBeNull();
  expect(document.activeElement).toBe(
    card().getByRole('heading', { level: 2, name: 'Structural framing' }),
  );
  workspace.projects[0].milestones[1].status = 'Rework required';
  rerender(
    <InspectionsScreen
      {...props}
      onCorrection={onCorrection}
      workspace={workspace}
    />,
  );
  expect(screen.queryByRole('textbox')).toBeNull();
});

it.each<[ProjectStatus, MilestoneStatus]>([
  ['Active', 'Paid'],
  ['Active', 'On hold / dispute'],
  ['Awaiting setup', 'Rework required'],
  ['Closed', 'Rework required'],
])(
  'CTR-FE-09: does not offer correction authority for %s / %s',
  (projectStatus, milestoneStatus) => {
    const { workspace, rerender, ...props } = setup();
    workspace.projects[0].status = projectStatus;
    workspace.projects[0].milestones[1].status = milestoneStatus;
    rerender(<InspectionsScreen {...props} workspace={workspace} />);
    expect(
      screen.queryByRole('button', { name: /add corrections/i }),
    ).toBeNull();
    expect(
      screen.queryByRole('button', { name: /confirm reinspection/i }),
    ).toBeNull();
    expect(screen.queryByRole('textbox')).toBeNull();
  },
);

it('CTR-FE-09: resets open drafts/history and hides stale feedback when changing projects', () => {
  const { workspace, onCorrection, rerender, ...props } = setup();
  workspace.projects[0].milestones[1].status = 'Rework required';
  rerender(
    <InspectionsScreen
      {...props}
      onCorrection={onCorrection}
      workspace={workspace}
    />,
  );
  fireEvent.click(
    card().getByRole('button', {
      name: 'Reports & history for Structural framing',
    }),
  );
  fireEvent.click(
    card().getByRole('button', {
      name: 'Add corrections for Structural framing',
    }),
  );
  fireEvent.change(
    screen.getByLabelText(/Correction summary for Structural framing/i),
    { target: { value: 'First project draft.' } },
  );
  fireEvent.change(
    screen.getByLabelText(/Correction photos for Structural framing/i),
    {
      target: {
        files: [new File(['photo'], 'corrected.jpg', { type: 'image/jpeg' })],
      },
    },
  );
  fireEvent.click(
    screen.getByRole('button', { name: 'Confirm reinspection request' }),
  );
  rerender(
    <InspectionsScreen
      {...props}
      onCorrection={onCorrection}
      workspace={workspace}
      feedback="Error: Correction service unavailable."
    />,
  );
  expect(screen.getByRole('status').textContent).toContain(
    'Correction service unavailable.',
  );
  fireEvent.change(screen.getByLabelText('Assigned project'), {
    target: { value: 'project-lilac' },
  });
  expect(props.setProjectId).toHaveBeenCalledWith('project-lilac');
  rerender(
    <InspectionsScreen
      {...props}
      onCorrection={onCorrection}
      workspace={workspace}
      projectId="project-lilac"
      feedback="Error: Correction service unavailable."
    />,
  );
  expect(screen.queryByText('Correction service unavailable.')).toBeNull();
  expect(screen.queryByRole('textbox')).toBeNull();
  expect(
    screen.queryByRole('region', { name: /Reports & history/ }),
  ).toBeNull();
  expect(screen.getByRole('article', { name: 'Final turnover' })).toBeTruthy();
});

it.each(['no projects', 'no milestones'])(
  'CTR-FE-09: gives a useful Inspection empty state for %s',
  (scenario) => {
    const workspace = createInitialState();
    if (scenario === 'no projects') workspace.projects = [];
    else workspace.projects[0].milestones = [];
    render(
      <InspectionsScreen
        workspace={workspace}
        projectId=""
        setProjectId={jest.fn()}
        busy={false}
        feedback=""
        onCorrection={jest.fn()}
      />,
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'Inspections' }),
    ).toBeTruthy();
    expect(screen.getByRole('status').textContent).toMatch(
      /No inspection records|No milestones/,
    );
    expect(
      screen.queryByRole('list', { name: 'Project milestones' }),
    ).toBeNull();
  },
);
