import {
  closureStateRepository,
  projectStateRepository,
} from '@gawa-yad/gawa-yad/data-access';
import { CLOSURE_SEED } from '@gawa-yad/gawa-yad/domain';
import { fireEvent, render } from '@testing-library/react-native';
import App from './App';

jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context/jest/mock').default,
  SafeAreaView: require('react-native').View,
  useSafeAreaInsets: () => ({ top: 44, right: 0, bottom: 34, left: 0 }),
}));
jest.mock('@callstack/liquid-glass', () => ({
  LiquidGlassView: require('react-native').View,
  isLiquidGlassSupported: true,
}));
jest.mock('react-native-maps', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: (props: object) =>
      React.createElement(View, { ...props, testID: 'native-map' }),
  };
});

beforeEach(() => {
  projectStateRepository.reset();
  closureStateRepository.reset();
});

const openProject = (api: ReturnType<typeof render>) =>
  fireEvent.press(api.getByRole('tab', { name: 'Projects' }));

// HO-UX-11
test('milestone opens read-only payment details; Paid needs partner confirmation', () => {
  const api = render(<App />);
  openProject(api);
  fireEvent.press(api.getByLabelText(/^Roofing, Awaiting homeowner review/));
  fireEvent.press(api.getByText('View payment details'));
  expect(api.getByText('Awaiting Homeowner Approval')).toBeTruthy();
  expect(api.getByText('No payment confirmation yet')).toBeTruthy();
  expect(api.queryByText(/Mark as paid/i)).toBeNull();
  fireEvent.press(api.getByLabelText('Back to milestone'));
  fireEvent.press(api.getByLabelText('Back to project'));
  fireEvent.press(api.getByLabelText(/^Structure, Paid/));
  fireEvent.press(api.getByText('View payment details'));
  expect(api.getByText('PAY-2026-0002')).toBeTruthy();
});

// HO-UX-12
test('closure shows outstanding punch items first and blocks early feedback', () => {
  const api = render(<App />);
  openProject(api);
  fireEvent.press(api.getByText('Project closure'));
  expect(api.getByText('Not yet closed')).toBeTruthy();
  expect(api.getByText(/2 outstanding/)).toBeTruthy();
  expect(api.getByText('Loose floor tiles')).toBeTruthy();
  expect(
    api.getByText('Feedback opens after your project is closed.'),
  ).toBeTruthy();
  expect(api.queryByText('Give feedback')).toBeNull();
});

test('feedback validates, submits once, and is only for closed projects', () => {
  expect(closureStateRepository.submitFeedback({ overall: 5 })).toEqual({
    ok: false,
    error: 'Feedback opens after project closure',
  });

  closureStateRepository.reset({ ...CLOSURE_SEED, closed: true });
  const api = render(<App />);
  openProject(api);
  fireEvent.press(api.getByText('Project closure'));
  fireEvent.press(api.getByText('Give feedback'));
  fireEvent.press(api.getByText('Submit feedback'));
  expect(api.getAllByRole('alert').length).toBe(4);

  for (const label of [
    'Overall experience',
    'Contractor experience',
    'Clarity of project milestones',
    'Inspection and approval experience',
  ]) {
    fireEvent.press(api.getByLabelText(`${label} 5 of 5`));
  }
  fireEvent.press(api.getByText('Submit feedback'));
  expect(api.getByText(/Your feedback was submitted/)).toBeTruthy();
  expect(closureStateRepository.submitFeedback({ overall: 5 })).toMatchObject({
    ok: false,
    error: 'Feedback was already submitted',
  });
});

// HO-UX-13
test('activity lists notifications and navigates to the milestone', () => {
  const api = render(<App />);
  fireEvent.press(api.getByText(/Activity \(2 unread\)/));
  expect(api.getByText('Roofing inspection passed')).toBeTruthy();
  fireEvent.press(api.getByLabelText('Roofing inspection passed, unread'));
  expect(api.getByText('Roofing')).toBeTruthy();
  expect(api.getByLabelText('Back to project')).toBeTruthy();
});

test('help is reachable from the profile and has no invented contact details', () => {
  const api = render(<App />);
  fireEvent.press(api.getByRole('tab', { name: 'Profile' }));
  fireEvent.press(api.getByText('Help and support'));
  expect(api.getByText('Payment release')).toBeTruthy();
  expect(
    api.getByText('Support contact details will be provided by GawaYad.'),
  ).toBeTruthy();
});
