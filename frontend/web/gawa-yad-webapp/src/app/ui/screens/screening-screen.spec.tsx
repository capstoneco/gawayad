import { fireEvent, render, screen, within } from '@testing-library/react';
import {
  createInitialState,
  DOCUMENT_KINDS,
} from '../../domain/constants/contractor-fixtures';
import type { ContractorWorkspaceState } from '../../domain/models/contractor';
import { ScreeningScreen } from './screening-screen';

function setup(draft = true) {
  const workspace = createInitialState();
  if (draft) {
    workspace.screeningStatus = 'Draft';
    workspace.screeningHistory = [];
  }
  const props = { workspace, busy: false, feedback: '', onSubmit: jest.fn() };
  return { ...render(<ScreeningScreen {...props} />), ...props };
}
function file(kind: string, name = 'document.pdf', type = 'application/pdf') {
  fireEvent.change(screen.getByLabelText(new RegExp('Choose ' + kind, 'i')), {
    target: { files: [new File(['demo metadata'], name, { type })] },
  });
}
function submit() {
  fireEvent.click(
    screen.getByRole('button', {
      name: /submit for review|update and resubmit/i,
    }),
  );
}

it('CTR-FE-03: shows a concise Screening heading, required document cards and an empty records state', () => {
  setup();
  expect(document.activeElement).toBe(
    screen.getByRole('heading', { level: 1, name: 'Screening' }),
  );
  expect(screen.getByRole('heading', { name: 'Documents' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Records' })).toBeTruthy();
  expect(screen.getByText('0 of 3 ready')).toBeTruthy();
  expect(screen.getByText('No submissions yet.')).toBeTruthy();
  for (const kind of DOCUMENT_KINDS)
    expect(screen.getByRole('region', { name: kind })).toBeTruthy();
  expect(screen.queryByRole('textbox')).toBeNull();
  expect(
    screen.queryByText(/verified builder|priority matching|15 MB/i),
  ).toBeNull();
});

it('CTR-FE-03: reports missing documents inline and focuses the first missing file without calling the service', () => {
  const { onSubmit } = setup();
  submit();
  expect(onSubmit).not.toHaveBeenCalled();
  expect(screen.getAllByRole('alert')).toHaveLength(3);
  const input = screen.getByLabelText(/Choose PCAB license/i);
  expect(document.activeElement).toBe(input);
  expect(input.getAttribute('aria-invalid')).toBe('true');
  expect(input.getAttribute('aria-describedby')).toBeTruthy();
  file('PCAB license');
  expect(screen.getAllByRole('alert')).toHaveLength(2);
  expect(screen.getByText('1 of 3 ready')).toBeTruthy();
});

it('CTR-FE-03: retains valid metadata on invalid replacement and restores focus on removal', () => {
  setup();
  file('PCAB license', 'valid-license.pdf');
  file('PCAB license', 'invalid.exe', 'application/octet-stream');
  expect(screen.getByRole('alert').textContent).toMatch(
    /Choose a PDF, JPEG or PNG/,
  );
  expect(screen.getByText(/valid-license.pdf/)).toBeTruthy();
  const card = within(screen.getByRole('region', { name: 'PCAB license' }));
  fireEvent.click(card.getByRole('button', { name: 'Remove' }));
  expect(screen.queryByText(/valid-license.pdf/)).toBeNull();
  expect(document.activeElement).toBe(
    screen.getByLabelText(/Choose PCAB license/i),
  );
});

it('CTR-FE-03: submits only the canonical three typed metadata records', () => {
  const { onSubmit } = setup();
  for (const kind of DOCUMENT_KINDS) file(kind);
  expect(screen.getByText('3 of 3 ready')).toBeTruthy();
  submit();
  expect(onSubmit).toHaveBeenCalledWith(
    DOCUMENT_KINDS.map((kind) => ({
      kind,
      name: 'document.pdf',
      type: 'application/pdf',
      size: 13,
    })),
  );
});

it('CTR-FE-03: disables edits while submitting, retains failed drafts and displays success after the form closes', () => {
  const { rerender, ...props } = setup();
  for (const kind of DOCUMENT_KINDS) file(kind);
  submit();
  rerender(<ScreeningScreen {...props} busy />);
  expect(
    screen
      .getByRole('button', { name: 'Submitting…' })
      .hasAttribute('disabled'),
  ).toBe(true);
  expect(
    screen.getByLabelText(/Choose PCAB license/i).matches(':disabled'),
  ).toBe(true);
  rerender(
    <ScreeningScreen
      {...props}
      feedback="Error: The mock service is unavailable."
    />,
  );
  expect(screen.getByRole('status').textContent).toMatch(/unavailable/);
  expect(screen.getByText('3 of 3 ready')).toBeTruthy();
  const workspace: ContractorWorkspaceState = {
    ...props.workspace,
    screeningStatus: 'Pending review',
    screeningHistory: [
      {
        date: '2026-12-08',
        status: 'Pending review',
        note: 'Documents submitted.',
        documents: [],
      },
    ],
  };
  rerender(
    <ScreeningScreen
      {...props}
      workspace={workspace}
      feedback="Documents submitted. Status is now Pending review."
    />,
  );
  expect(screen.getByRole('status').textContent).toMatch(/Documents submitted/);
  expect(
    screen.queryByRole('button', { name: /submit for review/i }),
  ).toBeNull();
});

it.each(['Pending review', 'Screened by GawaYad', 'Rejected'] as const)(
  'CTR-FE-04: keeps %s decisions and submitted records read-only',
  (status) => {
    const { rerender, ...props } = setup(false);
    rerender(
      <ScreeningScreen
        {...props}
        workspace={{ ...props.workspace, screeningStatus: status }}
      />,
    );
    expect(screen.getAllByText(status).length).toBeGreaterThan(0);
    expect(screen.queryByLabelText(/Choose PCAB/i)).toBeNull();
    expect(
      screen.queryByRole('button', {
        name: /approve|reject|delete|remove|submit/i,
      }),
    ).toBeNull();
    expect(screen.getByText(/sample-pcab-license.pdf/)).toBeTruthy();
  },
);

it('CTR-FE-04: preserves follow-up documents and lazily expands older immutable submission records', async () => {
  const props = {
    workspace: createInitialState(),
    busy: false,
    feedback: '',
    onSubmit: jest.fn(),
  };
  const previous = props.workspace.screeningHistory[0];
  const workspace: ContractorWorkspaceState = {
    ...props.workspace,
    screeningStatus: 'More information required',
    screeningNote: 'Replace the blurred ID.',
    screeningHistory: [
      previous,
      {
        ...previous,
        date: '2026-12-07',
        status: 'More information required',
        note: 'Replace the blurred ID.',
        documents: previous.documents.map((doc) => ({
          ...doc,
          name: 'follow-up-' + doc.name,
        })),
      },
    ],
  };
  render(<ScreeningScreen {...props} workspace={workspace} />);
  expect(
    screen.getByRole('button', { name: 'Update and resubmit' }),
  ).toBeTruthy();
  expect(screen.getByText('3 of 3 ready')).toBeTruthy();
  const records = within(screen.getByRole('region', { name: 'Records' }));
  expect(records.queryByText(/^sample-pcab-license.pdf/)).toBeNull();
  fireEvent.click(records.getByText('Record 1'));
  expect(await records.findByText(/^sample-pcab-license.pdf/)).toBeTruthy();
  expect(
    records.queryByRole('button', { name: /remove|delete|approve/i }),
  ).toBeNull();
});
