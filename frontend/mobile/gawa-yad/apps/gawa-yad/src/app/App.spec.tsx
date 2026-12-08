import { MILESTONES_SEED, PROJECT_SEED } from '@gawa-yad/gawa-yad/domain';
import {
  ApproveScreen,
  FLAT_TOKENS,
  ProfileScreen,
  ProgressScreen,
} from '@gawa-yad/gawa-yad/ui';
import { act, fireEvent, render, within } from '@testing-library/react-native';
import {
  Alert,
  GestureResponderEvent,
  PanResponder,
  Platform,
  StatusBar,
  StyleSheet,
} from 'react-native';
import { PaperProvider } from 'react-native-paper';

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
  expect(
    getByText('No contractors found. Try a different search or filter.'),
  ).toBeTruthy();
  expect(getByText('0 found')).toBeTruthy();
  jest.useRealTimers();
});

test('opens a selected contractor and returns to discovery using the Home tab', () => {
  const { getByLabelText, getByText, getByRole, queryByText } = render(<App />);

  fireEvent.press(getByLabelText('View Prime Construction'));
  expect(getByText('Prime Construction')).toBeTruthy();
  expect(getByText('Hire Contractor')).toBeTruthy();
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
    expect(getByText('Hire Contractor')).toBeTruthy();
    expect(getByTestId('app-safe-area').props.edges).toEqual([
      'top',
      'left',
      'right',
    ]);
    expect(tab('Profile').props.accessibilityState.selected).toBe(true);
    expect(tab('Home').props.accessibilityState.selected).toBe(false);
    const profileHeaderStyle = headerStyle();

    fireEvent.press(getByText('Hire Contractor'));
    expect(getByText('Project Progress')).toBeTruthy();
    expect(tab('Projects').props.accessibilityState.selected).toBe(true);
    expectHeaderMatchesProfile(profileHeaderStyle);

    fireEvent.press(tab('Approve'));
    expect(getByText('Approve Milestone')).toBeTruthy();
    expect(tab('Approve').props.accessibilityState.selected).toBe(true);
    expectHeaderMatchesProfile(profileHeaderStyle);

    fireEvent.press(tab('Home'));
    expect(getByLabelText('Find contractors')).toBeTruthy();
    expect(tab('Home').props.accessibilityState.selected).toBe(true);
  } finally {
    jest.restoreAllMocks();
  }
});

test('profile tabs, session favorites, and comparison use contractor data', () => {
  const { getByText, getByRole, getByLabelText, queryByText } = render(<App />);
  fireEvent.press(getByRole('tab', { name: 'Profile' }));
  expect(getByText('ABC Builders')).toBeTruthy();
  expect(queryByText('✓ Verified')).toBeNull();
  expect(getByText('No portfolio photos yet')).toBeTruthy();
  fireEvent.press(getByLabelText('Add to favorites'));
  expect(getByText('Saved for this session')).toBeTruthy();
  fireEvent.press(getByRole('tab', { name: 'Portfolio' }));
  expect(getByText('No portfolio photos yet')).toBeTruthy();
  fireEvent.press(getByRole('tab', { name: 'Reviews' }));
  expect(getByText('Review details unavailable')).toBeTruthy();
  fireEvent.press(getByText('Compare Contractors'));
  expect(getByText('ABC Builders · Current')).toBeTruthy();
  expect(getByText('SolidBuild Corp.')).toBeTruthy();
  fireEvent.press(getByText('Close'));
  fireEvent.press(getByRole('tab', { name: 'Home' }));
  fireEvent.press(getByLabelText('View Prime Construction'));
  expect(getByLabelText('Add to favorites')).toBeTruthy();
  fireEvent.press(getByRole('tab', { name: 'Home' }));
  fireEvent.press(getByLabelText('View ABC Builders'));
  expect(getByLabelText('Remove from favorites')).toBeTruthy();
  fireEvent.press(getByLabelText('Remove from favorites'));
  expect(queryByText('Saved for this session')).toBeNull();
  fireEvent.press(getByText('Compare Contractors'));
  fireEvent.press(getByLabelText('View SolidBuild Corp. profile'));
  expect(getByText('SolidBuild Corp.')).toBeTruthy();
  expect(
    getByRole('tab', { name: 'Overview' }).props.accessibilityState.selected,
  ).toBe(true);
});

test('profile renders provided portfolio, verification, and review details', () => {
  const contractor = {
    id: 'test',
    name: 'Example Contractor',
    specialty: 'Residential' as const,
    rating: '4.5',
    reviews: 1,
    projects: 12,
    onTimeRate: '90%',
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
    reviewDetails: [
      { id: 'r', author: 'Sam', rating: 5, comment: 'Great work.' },
    ],
  };
  const { getByText, getByLabelText, getByRole } = render(
    <PaperProvider>
      <ProfileScreen
        contractor={contractor}
        contractors={[contractor]}
        favorite={false}
        onToggleFavorite={jest.fn()}
        onSelectContractor={jest.fn()}
        onProceed={jest.fn()}
      />
    </PaperProvider>,
  );
  expect(getByText('✓ Verified')).toBeTruthy();
  expect(getByLabelText('Featured project')).toBeTruthy();
  expect(getByLabelText('Second project')).toBeTruthy();
  expect(getByText('Great work.')).toBeTruthy();
  fireEvent(getByLabelText('Featured project'), 'error');
  expect(getByText('Image unavailable')).toBeTruthy();
  fireEvent.press(getByRole('tab', { name: 'Reviews' }));
  expect(getByText('Sam')).toBeTruthy();
});

test('sample project supports milestone details and temporary scope edits', () => {
  const onReviewApproval = jest.fn();
  const { getByText, getByLabelText, getByRole, queryByText } = render(
    <PaperProvider>
      <ProgressScreen
        project={PROJECT_SEED}
        milestones={MILESTONES_SEED}
        onReviewApproval={onReviewApproval}
      />
    </PaperProvider>,
  );
  expect(getByText('62%')).toBeTruthy();
  expect(
    getByText(/Task durations and progress are not available/),
  ).toBeTruthy();
  const milestone = getByRole('button', {
    name: 'Roofing, Awaiting homeowner review, target Apr 20',
  });
  fireEvent.press(milestone);
  expect(getByText(/Target: Apr 20 · Awaiting homeowner review/)).toBeTruthy();
  expect(milestone.props.accessibilityState.expanded).toBe(true);
  fireEvent.press(milestone);
  expect(queryByText(/Target: Apr 20 · Awaiting homeowner review/)).toBeNull();

  fireEvent.press(getByLabelText('Approve sample'));
  expect(getByText(/No agreement made/)).toBeTruthy();
  fireEvent.press(getByLabelText('Edit scope'));
  fireEvent.changeText(getByLabelText('Work scope'), 'Build a house');
  fireEvent.press(getByText('Save'));
  expect(getByText('Build a house')).toBeTruthy();
  expect(getByLabelText('Approve sample')).toBeTruthy();
  fireEvent.press(getByLabelText('Edit scope'));
  fireEvent.changeText(getByLabelText('Work scope'), 'Discarded');
  fireEvent.press(getByText('Cancel'));
  expect(getByText('Build a house')).toBeTruthy();
  expect(queryByText('Discarded')).toBeNull();
  fireEvent.press(getByLabelText('Continue to milestone review'));
  expect(onReviewApproval).toHaveBeenCalledTimes(1);
});

test('recognizes the shared review status and removes the sample payment action after payment', () => {
  const onReleasePayment = jest.fn();
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(jest.fn());
  try {
    const { getByText, getByRole, queryByText, rerender } = render(
      <PaperProvider>
        <ApproveScreen
          milestones={MILESTONES_SEED}
          onReleasePayment={onReleasePayment}
        />
      </PaperProvider>,
    );
    expect(getByText('Roofing Work')).toBeTruthy();
    fireEvent.press(getByRole('button', { name: /Mark sample paid/ }));
    expect(onReleasePayment).toHaveBeenCalledWith('m3');
    expect(alert).toHaveBeenCalledWith(
      'Sample milestone updated',
      expect.stringContaining('No payment was made'),
    );
    rerender(
      <PaperProvider>
        <ApproveScreen
          milestones={MILESTONES_SEED.map((milestone) =>
            milestone.id === 'm3'
              ? { ...milestone, status: 'Paid' }
              : milestone,
          )}
          onReleasePayment={onReleasePayment}
        />
      </PaperProvider>,
    );
    expect(queryByText(/Mark sample paid/)).toBeNull();
    expect(
      getByRole('button', { name: 'No milestone awaiting review' }).props
        .accessibilityState.disabled,
    ).toBe(true);
  } finally {
    alert.mockRestore();
  }
});

test('sample project handles an empty milestone list', () => {
  const { getByText } = render(
    <PaperProvider>
      <ProgressScreen
        project={PROJECT_SEED}
        milestones={[]}
        onReviewApproval={jest.fn()}
      />
    </PaperProvider>,
  );
  expect(getByText('No milestones available.')).toBeTruthy();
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
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(jest.fn());
  const { getByRole, getByTestId, getByText, getByLabelText } = render(<App />);
  fireEvent.press(getByRole('tab', { name: 'Profile' }));
  expect(
    within(getByTestId('screen-content')).queryByTestId('bottom-action'),
  ).toBeNull();
  fireEvent.press(getByTestId('bottom-action'));
  expect(getByText('Project Progress')).toBeTruthy();
  expect(
    within(getByTestId('screen-content')).queryByTestId('bottom-action'),
  ).toBeNull();
  fireEvent.press(getByLabelText('Continue to milestone review'));
  expect(getByText('Approve Milestone')).toBeTruthy();
  expect(
    within(getByTestId('screen-content')).queryByTestId('bottom-action'),
  ).toBeNull();
  fireEvent.press(getByTestId('bottom-action'));
  expect(alert).toHaveBeenCalledTimes(1);
  expect(alert).toHaveBeenCalledWith(
    'Sample milestone updated',
    expect.stringContaining('No payment was made.'),
  );
  expect(getByTestId('bottom-action').props.accessibilityState.disabled).toBe(
    true,
  );
  fireEvent.press(getByTestId('bottom-action'));
  expect(alert).toHaveBeenCalledTimes(1);
  alert.mockRestore();
});
