import { fireEvent, render, screen, within } from '@testing-library/react';
import { createInitialState } from '../../domain/constants/contractor-fixtures';
import { PaymentsScreen } from './payments-screen';

it('CTR-FE-10: groups milestone records by project and filters without changing totals', () => {
  render(<PaymentsScreen workspace={createInitialState()} />);
  expect(document.activeElement).toBe(
    screen.getByRole('heading', { level: 1, name: 'Payments' }),
  );
  const table = screen.getByRole('table', { name: 'Milestone payments' });
  const project = within(table)
    .getByText('Sampaguita family home')
    .closest('tbody');
  if (!project) throw new Error('Project payment group is missing');
  expect(within(project).getByText('Structural framing')).toBeTruthy();
  expect(within(project).queryByText('Lilac bungalow extension')).toBeNull();
  const paid = screen.getByRole('button', { name: 'Paid 2' });
  fireEvent.click(paid);
  expect(paid.getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByText('Site preparation & foundation')).toBeTruthy();
  expect(screen.getByText('Lilac bungalow extension')).toBeTruthy();
  expect(screen.queryByText('Structural framing')).toBeNull();
  expect(screen.getByRole('button', { name: 'Open 3' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'On hold 0' }));
  expect(screen.getByRole('status').textContent).toContain(
    'No milestones on hold',
  );
  expect(screen.queryByRole('table')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'All 5' }));
  expect(screen.getByText('Structural framing')).toBeTruthy();
});

it('CTR-FE-10: preserves canonical review, hold and release labels without payment authority', () => {
  const workspace = createInitialState();
  workspace.projects = [workspace.projects[0]];
  workspace.projects[0].milestones[2].status = 'On hold / dispute';
  workspace.projects[0].milestones[3].status = 'Approved for release';
  render(<PaymentsScreen workspace={workspace} />);
  const table = screen.getByRole('table', { name: 'Milestone payments' });
  expect(within(table).getByText('Awaiting homeowner review')).toBeTruthy();
  expect(within(table).getByText('Approved for release')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'On hold 1' }));
  expect(screen.getByText('On hold / dispute')).toBeTruthy();
  expect(screen.queryByText('Awaiting homeowner review')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Open 2' }));
  expect(screen.getByText('Approved for release')).toBeTruthy();
  expect(screen.queryByText('On hold / dispute')).toBeNull();
  expect(
    screen.queryByRole('button', {
      name: /approve|clear dispute|mark paid|pay now|withdraw|release payment/i,
    }),
  ).toBeNull();
});

it('CTR-FE-10: shows supplied paid amount and date independently, including a zero amount', () => {
  const workspace = createInitialState();
  workspace.projects = [workspace.projects[0]];
  const [foundation, framing, finishes, turnover] =
    workspace.projects[0].milestones;
  foundation.paidDate = undefined;
  framing.status = 'Paid';
  framing.paidDate = '2026-12-21';
  framing.confirmedAmount = undefined;
  finishes.status = 'Paid';
  finishes.confirmedAmount = 0;
  finishes.paidDate = '2027-02-11';
  turnover.confirmedAmount = 999;
  turnover.paidDate = '2027-03-16';
  render(<PaymentsScreen workspace={workspace} />);
  const foundationRow = within(
    screen.getByRole('row', { name: /Site preparation & foundation/ }),
  );
  expect(foundationRow.getAllByText('₱590,000')).toHaveLength(2);
  expect(foundationRow.getByText('Date not supplied')).toBeTruthy();
  const framingRow = within(
    screen.getByRole('row', { name: /Structural framing/ }),
  );
  expect(framingRow.getByText('Amount not supplied')).toBeTruthy();
  expect(framingRow.getByText('2026-12-21')).toBeTruthy();
  const finishesRow = within(
    screen.getByRole('row', { name: /Interior finishes/ }),
  );
  expect(finishesRow.getByText('₱0')).toBeTruthy();
  expect(finishesRow.getByText('2027-02-11')).toBeTruthy();
  const turnoverRow = within(
    screen.getByRole('row', { name: /Final turnover/ }),
  );
  expect(turnoverRow.queryByText('₱999')).toBeNull();
  expect(turnoverRow.queryByText('2027-03-16')).toBeNull();
});

it.each(['no projects', 'no milestones'])(
  'CTR-FE-10: shows a useful empty state for %s without implying paid records',
  (scenario) => {
    const workspace = createInitialState();
    if (scenario === 'no projects') workspace.projects = [];
    else
      workspace.projects.forEach((project) => {
        project.milestones = [];
      });
    render(<PaymentsScreen workspace={workspace} />);
    expect(
      screen.getByRole('heading', { name: 'No payment records' }),
    ).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.queryByRole('button', { name: /Paid/ })).toBeNull();
    expect(screen.queryByText(/₱/)).toBeNull();
  },
);
