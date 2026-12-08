import { projectStateRepository } from '@gawa-yad/gawa-yad/data-access';
import { PROJECT_SEED, canTransition } from '@gawa-yad/gawa-yad/domain';
import {
  FLAT_TOKENS,
  ProfileScreen,
  ProgressScreen,
} from '@gawa-yad/gawa-yad/ui';
import { act, fireEvent, render, within } from '@testing-library/react-native';
import {
  GestureResponderEvent,
  PanResponder,
  Platform,
  StatusBar,
  StyleSheet,
} from 'react-native';
import { PaperProvider } from 'react-native-paper';

import App from './App';

beforeEach(() => projectStateRepository.reset());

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

test('renders correctly', () => {
  const { getByLabelText, getByTestId, queryByText } = render(<App />);
  expect(queryByText('GAWA-YAD')).toBeNull();
  expect(queryByText('Find Verified Contractors')).toBeNull();
  expect(getByLabelText('Find contractors')).toBeTruthy();
  expect(
    StyleSheet.flatten(getByTestId('screen-header').props.style),
  ).toMatchObject({
    backgroundColor: 'transparent',
    borderWidth: 0,
    elevation: 0,
    shadowOpacity: 0,
  });
});

test('loads the native renderer', () => {
  const renderer = require('react-native/Libraries/Renderer/shims/ReactNative');
  expect(renderer.default.findNodeHandle).toBeInstanceOf(Function);
});

test('uses a transparent status bar and muted Apple map style on iOS', () => {
  jest.replaceProperty(Platform, 'OS', 'ios');
  try {
    const { getByTestId, UNSAFE_getByType } = render(<App />);
    expect(UNSAFE_getByType(StatusBar).props.backgroundColor).toBe(
      'transparent',
    );
    expect(
      StyleSheet.flatten(getByTestId('status-bar-backdrop').props.style)
        .backgroundColor,
    ).toBe('transparent');
    expect(getByTestId('native-map').props.mapType).toBe('mutedStandard');
  } finally {
    jest.restoreAllMocks();
  }
});

test('uses a muted transport palette on Android maps', () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  try {
    const { getByTestId, UNSAFE_getByType } = render(
      <App mapsApiKeyConfigured />,
    );
    expect(UNSAFE_getByType(StatusBar).props.translucent).toBe(true);
    expect(getByTestId('native-map').props.customMapStyle).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          featureType: 'poi',
          stylers: expect.arrayContaining([
            expect.objectContaining({ visibility: 'off' }),
          ]),
        }),
        expect.objectContaining({
          featureType: 'water',
          elementType: 'geometry',
          stylers: expect.arrayContaining([
            expect.objectContaining({ color: FLAT_TOKENS.colors.mapBg }),
          ]),
        }),
      ]),
    );
  } finally {
    jest.restoreAllMocks();
  }
});

test('filters and searches contractors, including an empty result', () => {
  jest.useFakeTimers();
  const { getByText, queryByText, getByLabelText, getByRole } = render(<App />);
  const isSelected = (name: string) =>
    getByRole('button', { name }).props.accessibilityState.selected;

  expect(isSelected('All')).toBe(true);
  fireEvent.press(getByRole('button', { name: 'Commercial' }));
  act(() => jest.advanceTimersByTime(200));
  expect(isSelected('Commercial')).toBe(true);
  expect(isSelected('All')).toBe(false);
  expect(isSelected('Residential')).toBe(false);
  expect(getByText('SolidBuild Corp.')).toBeTruthy();
  expect(queryByText('ABC Builders')).toBeNull();

  fireEvent.press(getByRole('button', { name: 'Residential' }));
  act(() => jest.advanceTimersByTime(200));
  expect(isSelected('Residential')).toBe(true);
  expect(isSelected('Commercial')).toBe(false);
  expect(getByText('ABC Builders')).toBeTruthy();
  expect(queryByText('SolidBuild Corp.')).toBeNull();

  fireEvent.changeText(getByLabelText('Find contractors'), 'missing');
  expect(getByText('No contractors found')).toBeTruthy();
  expect(getByText('Try a different search or filter.')).toBeTruthy();
  expect(getByText('0 found')).toBeTruthy();
  jest.useRealTimers();
});

test('home cards show no unsupported ratings and claim screening only when confirmed', () => {
  const { getAllByText, queryByText } = render(<App />);

  expect(queryByText(/★|\(128\)|4\.9/)).toBeNull();
  expect(getAllByText('Screening not available')).toHaveLength(1);
  expect(getAllByText('Screened by GawaYad')).toHaveLength(2);
});

test('opens a selected contractor and returns to discovery using the Home tab', () => {
  const { getByLabelText, getByText, getByRole, queryByText } = render(<App />);

  fireEvent.press(getByLabelText('View Prime Construction'));
  expect(getByText('Prime Construction')).toBeTruthy();
  expect(getByText('Review quotation')).toBeTruthy();
  expect(queryByText('← Back to Contractors')).toBeNull();
  fireEvent.press(getByRole('tab', { name: 'Home' }));
  expect(getByLabelText('Find contractors')).toBeTruthy();
  expect(
    getByRole('tab', { name: 'Home' }).props.accessibilityState.selected,
  ).toBe(true);
});

test('navigates with iOS tabs and keeps selection in sync with screen actions', () => {
  jest.replaceProperty(Platform, 'OS', 'ios');
  try {
    const { getByRole, getByText, getByTestId, getByLabelText } = render(
      <App />,
    );
    const tab = (name: string) => getByRole('tab', { name });
    const headerStyle = () =>
      StyleSheet.flatten(getByTestId('screen-header').props.style);
    expect(headerStyle()).toMatchObject({
      backgroundColor: 'transparent',
      borderWidth: 0,
      elevation: 0,
      shadowOpacity: 0,
    });
    const expectHeaderMatchesProfile = (
      profileHeaderStyle: ReturnType<typeof headerStyle>,
    ) =>
      expect(headerStyle()).toMatchObject({
        backgroundColor: profileHeaderStyle.backgroundColor,
        borderColor: profileHeaderStyle.borderColor,
        borderRadius: profileHeaderStyle.borderRadius,
        borderWidth: profileHeaderStyle.borderWidth,
      });

    expect(
      StyleSheet.flatten(getByTestId('main-tab-bar').props.style),
    ).toMatchObject({
      marginHorizontal: 16,
      borderRadius: 28,
    });
    expect(tab('Home').props.accessibilityState.selected).toBe(true);
    expect(getByTestId('app-safe-area').props.edges).toEqual(['left', 'right']);
    expect(
      StyleSheet.flatten(getByTestId('discover-search-panel').props.style).top,
    ).toBe(56);
    expect(
      StyleSheet.flatten(getByTestId('status-bar-backdrop').props.style).height,
    ).toBe(44);
    expect(
      StyleSheet.flatten(getByTestId('contractor-sheet').props.style).bottom,
    ).toBe(0);
    expect(
      StyleSheet.flatten(getByTestId('contractor-list').props.style)
        .marginBottom,
    ).toBe(106);

    fireEvent.press(tab('Profile'));
    expect(getByText('Review quotation')).toBeTruthy();
    expect(getByTestId('app-safe-area').props.edges).toEqual([
      'top',
      'left',
      'right',
    ]);
    expect(tab('Profile').props.accessibilityState.selected).toBe(true);
    expect(tab('Home').props.accessibilityState.selected).toBe(false);
    const profileHeaderStyle = headerStyle();

    fireEvent.press(tab('Projects'));
    expect(getByText('PROJECT WORKSPACE')).toBeTruthy();
    expect(tab('Projects').props.accessibilityState.selected).toBe(true);
    expectHeaderMatchesProfile(profileHeaderStyle);

    fireEvent.press(tab('Approve'));
    expect(getByText('Awaiting your review')).toBeTruthy();
    expect(tab('Approve').props.accessibilityState.selected).toBe(true);
    expectHeaderMatchesProfile(profileHeaderStyle);

    fireEvent.press(tab('Home'));
    expect(getByLabelText('Find contractors')).toBeTruthy();
    expect(tab('Home').props.accessibilityState.selected).toBe(true);
  } finally {
    jest.restoreAllMocks();
  }
});

test('HO-UX-05: profile shows screening, "Not available" and no invented metrics', () => {
  const { getByText, getByRole, getByLabelText, queryByText, getAllByText } =
    render(<App />);
  fireEvent.press(getByRole('tab', { name: 'Profile' }));
  expect(getByText('ABC Builders')).toBeTruthy();
  expect(getByText('Screened by GawaYad')).toBeTruthy();
  expect(queryByText(/★|reviews|Response rate|On-time/)).toBeNull();
  expect(getByText('No portfolio photos yet')).toBeTruthy();
  fireEvent.press(getByLabelText('Add to favorites'));
  expect(getByText('Saved for this session')).toBeTruthy();
  fireEvent.press(getByRole('tab', { name: 'Portfolio' }));
  expect(getByText(/Two-storey family home/)).toBeTruthy();
  fireEvent.press(getByRole('tab', { name: 'Verified info' }));
  expect(getByText(/not a formal accreditation/)).toBeTruthy();
  expect(getAllByText('12 years').length).toBeGreaterThan(0);
  fireEvent.press(getByRole('tab', { name: 'Home' }));
  fireEvent.press(getByLabelText('View SolidBuild Corp.'));
  expect(getByText('Screening not available')).toBeTruthy();
  expect(getByText('Quotation not available')).toBeTruthy();
  expect(getAllByText('Not available').length).toBeGreaterThan(0);
});

test('profile renders provided portfolio photos', () => {
  const contractor = {
    id: 'test',
    name: 'Example Contractor',
    specialty: 'Residential' as const,
    verified: true,
    portfolio: [
      {
        id: 'a',
        title: 'Featured project',
        imageUrl: 'https://example.test/a.jpg',
      },
      {
        id: 'b',
        title: 'Second project',
        imageUrl: 'https://example.test/b.jpg',
      },
    ],
  };
  const { getByText, getByLabelText } = render(
    <PaperProvider>
      <ProfileScreen
        contractor={contractor}
        favorite={false}
        onToggleFavorite={jest.fn()}
        onCompare={jest.fn()}
      />
    </PaperProvider>,
  );
  expect(getByText('Screened by GawaYad')).toBeTruthy();
  expect(getByLabelText('Featured project')).toBeTruthy();
  expect(getByLabelText('Second project')).toBeTruthy();
  fireEvent(getByLabelText('Featured project'), 'error');
  expect(getByText('Image unavailable')).toBeTruthy();
});

test('HO-UX-05/06/07: compare, review quotations, select and review agreement', () => {
  const {
    getByText,
    getByLabelText,
    getByRole,
    getByTestId,
    queryByText,
    getAllByText,
  } = render(<App />);
  fireEvent.press(getByRole('tab', { name: 'Profile' }));
  fireEvent.press(getByText('Compare Contractors'));
  expect(getByText('Compare contractors')).toBeTruthy();
  expect(getByText('₱2,950,000')).toBeTruthy();
  expect(getByText('₱3,120,000')).toBeTruthy();
  expect(queryByText('SolidBuild Corp.')).toBeNull();
  expect(queryByText(/★/)).toBeNull();
  expect(
    getByRole('tab', { name: 'Profile' }).props.accessibilityState.selected,
  ).toBe(true);

  fireEvent.press(getByLabelText('View quotation from Prime Construction'));
  expect(getByText('QUOTATION 2 OF 2')).toBeTruthy();
  fireEvent.press(getByLabelText('Previous quotation'));
  expect(getByText('QUOTATION 1 OF 2')).toBeTruthy();
  expect(getByText('ABC Builders')).toBeTruthy();
  expect(getByText('Exclusions')).toBeTruthy();

  fireEvent.press(getByTestId('bottom-action'));
  expect(getByText(/does not authorize work or payment/)).toBeTruthy();
  fireEvent.press(getByText('Confirm selection'));
  expect(getByText('Contractor selected')).toBeTruthy();

  fireEvent.press(getByText('Review agreement'));
  expect(getAllByText('Awaiting setup').length).toBeGreaterThan(0);
  expect(queryByText('Active')).toBeNull();
  expect(getByText('1. Foundation')).toBeTruthy();
  expect(getAllByText('₱590,000')).toHaveLength(2);
  expect(getAllByText(/Evidence:/)).toHaveLength(5);
  expect(
    getByRole('tab', { name: 'Projects' }).props.accessibilityState.selected,
  ).toBe(true);

  fireEvent.press(getByText('View project'));
  expect(getByText('PROJECT WORKSPACE')).toBeTruthy();
  fireEvent.press(getByRole('tab', { name: 'Profile' }));
  expect(getByText('Review quotation')).toBeTruthy();
});

const press = (api: ReturnType<typeof render>, name: string | RegExp) =>
  fireEvent.press(api.getByRole('button', { name }));

test('HO-UX-08: workspace shows derived progress, statuses and updates', () => {
  const api = render(<App />);
  fireEvent.press(api.getByRole('tab', { name: 'Projects' }));
  expect(api.getByText('House Construction')).toBeTruthy();
  expect(api.getByText('Active')).toBeTruthy();
  expect(api.getByText('60%')).toBeTruthy();
  expect(api.queryByText('62%')).toBeNull();
  expect(api.getByText('1 awaiting your review')).toBeTruthy();
  expect(api.getByText('Rework required')).toBeTruthy();
  expect(api.getByText('Not started')).toBeTruthy();
  expect(api.getByText(/Roof sheets installed/)).toBeTruthy();

  press(api, /^Roofing,/);
  expect(api.getByText('MILESTONE')).toBeTruthy();
  expect(api.getByText('Progress updates')).toBeTruthy();
  expect(api.getByText('Not approved')).toBeTruthy();
  expect(api.getByText('Not paid')).toBeTruthy();
  expect(api.getAllByText('Apr 18, 2026, 9:30 AM').length).toBeGreaterThan(0);
  fireEvent.press(api.getByLabelText('View photo 1'));
  fireEvent.press(api.getByLabelText('Close photo'));
  press(api, 'Back to project');
  expect(api.getByText('PROJECT WORKSPACE')).toBeTruthy();
});

test('HO-UX-08: workspace handles missing milestones and updates', () => {
  const { getByText } = render(
    <PaperProvider>
      <ProgressScreen
        project={PROJECT_SEED}
        milestones={[]}
        updates={[]}
        onOpenMilestone={jest.fn()}
        onOpenClosure={jest.fn()}
      />
    </PaperProvider>,
  );
  expect(getByText('No milestones available')).toBeTruthy();
  expect(getByText('Progress not available')).toBeTruthy();
  expect(getByText('No progress updates yet')).toBeTruthy();
});

test('HO-UX-09: inspection report shows deficiencies and next steps', () => {
  const api = render(<App />);
  fireEvent.press(api.getByRole('tab', { name: 'Projects' }));
  press(api, /^Finishing,/);
  expect(api.queryByRole('button', { name: 'Approve Milestone' })).toBeNull();
  expect(api.getByText('Not available while rework required')).toBeTruthy();
  press(api, 'View inspection report');
  expect(api.getByText('Deficiencies found')).toBeTruthy();
  expect(api.getByText(/Loose floor tiles/)).toBeTruthy();
  expect(api.getByText(/Repaint the affected wall/)).toBeTruthy();
  expect(api.getByText(/Needs correction · Tiles are level/)).toBeTruthy();
  press(api, 'Back to milestone');
  press(api, 'Back to project');
  press(api, /^Roofing,/);
  press(api, 'View inspection report');
  expect(api.getByText('Inspection passed')).toBeTruthy();
  expect(api.getByText('None found')).toBeTruthy();
});

test('HO-UX-10: approval needs confirmation and never marks the milestone paid', () => {
  const api = render(<App />);
  fireEvent.press(api.getByRole('tab', { name: 'Approve' }));
  expect(api.getByText('Roofing')).toBeTruthy();
  press(api, 'Approve Milestone');
  expect(api.getByText(/may authorize payment release/)).toBeTruthy();
  fireEvent.press(api.getByText('Cancel'));
  expect(api.getByText('Roofing')).toBeTruthy();

  press(api, 'Approve Milestone');
  fireEvent.press(api.getByText('Confirm approval'));
  expect(api.getByText(/Milestone approved/)).toBeTruthy();
  expect(api.getByText('No approvals pending')).toBeTruthy();

  fireEvent.press(api.getByRole('tab', { name: 'Projects' }));
  expect(api.getByText('Approved for release')).toBeTruthy();
  expect(api.getByText('60%')).toBeTruthy();
});

test('HO-UX-10: a concern needs a description and puts the milestone on hold', () => {
  const api = render(<App />);
  fireEvent.press(api.getByRole('tab', { name: 'Approve' }));
  press(api, 'Raise a Concern');
  press(api, 'Review concern');
  expect(api.getByText('Describe your concern to continue')).toBeTruthy();

  fireEvent.changeText(
    api.getByLabelText('Describe your concern'),
    'Cracks on the roof edge',
  );
  press(api, 'Review concern');
  press(api, 'Submit concern');
  expect(api.getByText('Concern submitted')).toBeTruthy();
  expect(api.getByText(/On hold \/ dispute/)).toBeTruthy();

  press(api, 'View milestone');
  expect(api.getByText('Your concern')).toBeTruthy();
  expect(api.queryByRole('button', { name: 'Approve Milestone' })).toBeNull();
  fireEvent.press(api.getByRole('tab', { name: 'Approve' }));
  expect(api.getByText('No approvals pending')).toBeTruthy();
});

test('HO-UX-10: invalid milestone transitions are rejected', () => {
  expect(canTransition('Under inspection', 'Approved for release')).toBe(false);
  expect(canTransition('Awaiting homeowner review', 'Paid')).toBe(false);
  expect(
    canTransition('Awaiting homeowner review', 'Approved for release'),
  ).toBe(true);

  for (const id of ['m1', 'm4', 'm5']) {
    expect(projectStateRepository.approveMilestone(id).ok).toBe(false);
  }
  expect(projectStateRepository.raiseConcern('m3', '  ').ok).toBe(false);
  expect(projectStateRepository.raiseConcern('m4', 'Late').ok).toBe(false);
  expect(projectStateRepository.raiseConcern('m3', 'Cracks').ok).toBe(true);
  expect(projectStateRepository.raiseConcern('m3', 'Again').ok).toBe(false);
  expect(projectStateRepository.approveMilestone('m3').ok).toBe(false);
});

test('keeps the existing Android tab bar layout', () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  try {
    const { getByTestId } = render(<App />);
    const style = StyleSheet.flatten(getByTestId('main-tab-bar').props.style);
    expect(style.marginHorizontal).toBeUndefined();
    expect(style.borderRadius).toBeUndefined();
  } finally {
    jest.restoreAllMocks();
  }
});

test('shows a configuration message instead of a map on Android without a key', () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  try {
    const { getByText, queryByTestId, rerender, getByTestId } = render(<App />);
    expect(getByText(/Configure an Android Google Maps API key/)).toBeTruthy();
    expect(queryByTestId('native-map')).toBeNull();
    rerender(<App mapsApiKeyConfigured />);
    expect(getByTestId('native-map')).toBeTruthy();
  } finally {
    jest.restoreAllMocks();
  }
});

test('expands and collapses the contractor sheet by drag and accessible controls', () => {
  const responder = jest.spyOn(PanResponder, 'create');
  const { getByTestId, getByLabelText } = render(<App />);
  fireEvent(getByTestId('discover-map-area'), 'layout', {
    nativeEvent: { layout: { height: 600, width: 390, x: 0, y: 0 } },
  });
  const sheet = getByTestId('contractor-sheet');
  const control = getByLabelText('Contractor list');
  expect(StyleSheet.flatten(sheet.props.style).height).toBeCloseTo(273.96);
  expect(getByTestId('native-map').props.mapPadding.bottom).toBeCloseTo(273.96);

  const handlers = responder.mock.calls[responder.mock.calls.length - 1][0];
  const gesture = {
    stateID: 1,
    moveX: 0,
    moveY: 0,
    x0: 0,
    y0: 0,
    dx: 0,
    dy: -100,
    vx: 0,
    vy: -0.8,
    numberActiveTouches: 1,
    _accountsForMovesUpTo: 0,
  };
  const event = {} as GestureResponderEvent;
  act(() => {
    handlers.onPanResponderGrant?.(event, gesture);
    handlers.onPanResponderMove?.(event, gesture);
  });
  expect(StyleSheet.flatten(sheet.props.style).height).toBeCloseTo(373.96);
  act(() => handlers.onPanResponderRelease?.(event, gesture));
  expect(StyleSheet.flatten(sheet.props.style).height).toBe(386);
  expect(getByTestId('native-map').props.mapPadding.bottom).toBe(386);
  expect(control.props.accessibilityValue.text).toBe('Expanded');

  fireEvent(control, 'accessibilityAction', {
    nativeEvent: { actionName: 'decrement' },
  });
  expect(StyleSheet.flatten(sheet.props.style).height).toBeCloseTo(273.96);
  fireEvent.press(control);
  expect(StyleSheet.flatten(sheet.props.style).height).toBe(386);
  responder.mockRestore();
});

test('keeps primary actions outside scrolling content and preserves navigation', () => {
  const { getByRole, getByTestId, getByText } = render(<App />);
  fireEvent.press(getByRole('tab', { name: 'Profile' }));
  expect(
    within(getByTestId('screen-content')).queryByTestId('bottom-action'),
  ).toBeNull();
  fireEvent.press(getByRole('tab', { name: 'Projects' }));
  expect(getByText('PROJECT WORKSPACE')).toBeTruthy();
  fireEvent.press(getByRole('tab', { name: 'Approve' }));
  expect(getByText('Awaiting your review')).toBeTruthy();
});
