import { Contractor, ProjectSpecialty } from '@gawa-yad/gawa-yad/domain';
import { useMemo, useRef, useState } from 'react';
import {
  PanResponder,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Button, Text, TextInput, TouchableRipple } from 'react-native-paper';
import { AppIcon } from '../components/AppIcon';
import { ContractorCard } from '../components/ContractorCard';
import { ContractorMap } from '../components/ContractorMap';
import { EmptyState } from '../components/FeedbackState';
import { FilterChip } from '../components/FilterChip';
import { ScreenHeader } from '../components/ScreenHeader';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  search: string;
  onSearchChange: (val: string) => void;
  filter: ProjectSpecialty;
  onFilterChange: (val: ProjectSpecialty) => void;
  contractors: Contractor[];
  onSelectContractor: (contractor: Contractor) => void;
  mapsAvailable: boolean;
  unreadActivity?: number;
  onOpenActivity?: () => void;
  topInset: number;
  bottomInset: number;
}

const FILTERS: {
  label: ProjectSpecialty;
  icon: 'all' | 'home' | 'building';
}[] = [
  { label: 'All', icon: 'all' },
  { label: 'Residential', icon: 'home' },
  { label: 'Commercial', icon: 'building' },
];

export function DiscoverScreen({
  search,
  onSearchChange,
  filter,
  onFilterChange,
  contractors,
  onSelectContractor,
  mapsAvailable,
  unreadActivity = 0,
  onOpenActivity,
  topInset,
  bottomInset,
}: Props) {
  const [height, setHeight] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [dragHeight, setDragHeight] = useState<number | null>(null);
  const startHeight = useRef(0);
  const availableHeight = Math.max(0, height - bottomInset);
  const collapsedHeight = Math.min(260, availableHeight * 0.34);
  const expandedHeight = Math.min(
    availableHeight * 0.8,
    Math.max(collapsedHeight, availableHeight - topInset - 170),
  );
  const sheetHeight =
    dragHeight ?? (expanded ? expandedHeight : collapsedHeight);
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_, gesture) =>
          Math.abs(gesture.dy) > 5 &&
          Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderGrant: () => {
          startHeight.current = expanded ? expandedHeight : collapsedHeight;
        },
        onPanResponderMove: (_, gesture) => {
          setDragHeight(
            Math.max(
              collapsedHeight,
              Math.min(expandedHeight, startHeight.current - gesture.dy),
            ),
          );
        },
        onPanResponderRelease: (_, gesture) => {
          const nextHeight = startHeight.current - gesture.dy;
          setExpanded(
            Math.abs(gesture.vy) > 0.5
              ? gesture.vy < 0
              : nextHeight > (collapsedHeight + expandedHeight) / 2,
          );
          setDragHeight(null);
        },
        onPanResponderTerminate: () => setDragHeight(null),
      }),
    [collapsedHeight, expanded, expandedHeight],
  );

  return (
    <View
      testID="discover-map-area"
      style={styles.container}
      onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
    >
      <ContractorMap
        mapsAvailable={mapsAvailable}
        bottomInset={sheetHeight + bottomInset}
      />
      {topInset > 0 && (
        <View
          testID="status-bar-backdrop"
          pointerEvents="none"
          style={[styles.statusBarBackdrop, { height: topInset }]}
        />
      )}

      <View
        testID="discover-search-panel"
        style={[styles.searchPanel, { top: topInset + 12 }]}
        pointerEvents="box-none"
      >
        <ScreenHeader testID="screen-header" style={styles.transparentHeader}>
          <TextInput
            mode="outlined"
            dense
            style={styles.input}
            outlineStyle={styles.inputOutline}
            left={
              <TextInput.Icon
                icon={({ size, color }) => (
                  <AppIcon name="search" color={color} size={size} />
                )}
              />
            }
            placeholder="Find contractors"
            placeholderTextColor={FLAT_TOKENS.colors.muted}
            value={search}
            onChangeText={onSearchChange}
            accessibilityLabel="Find contractors"
            returnKeyType="search"
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
            keyboardShouldPersistTaps="handled"
          >
            {FILTERS.map(({ label, icon }) => (
              <FilterChip
                key={label}
                label={label}
                icon={icon}
                selected={filter === label}
                onPress={() => onFilterChange(label)}
              />
            ))}
          </ScrollView>
          {onOpenActivity && (
            <Button
              mode="text"
              compact
              onPress={onOpenActivity}
              textColor={FLAT_TOKENS.colors.navy}
              style={{ alignSelf: 'flex-start' }}
            >
              {`Activity (${unreadActivity} unread)`}
            </Button>
          )}
          {mapsAvailable && Platform.OS !== 'web' && (
            <Text style={styles.mapLabel}>
              Metro Manila overview · Contractor locations unavailable
            </Text>
          )}
        </ScreenHeader>
      </View>

      <View
        testID="contractor-sheet"
        style={[styles.sheet, { height: sheetHeight + bottomInset }]}
      >
        <View testID="contractor-sheet-drag" {...panResponder.panHandlers}>
          <TouchableRipple
            onPress={() => setExpanded(!expanded)}
            accessibilityRole="adjustable"
            accessibilityLabel="Contractor list"
            accessibilityHint="Swipe up or down, or tap, to expand or collapse"
            accessibilityValue={{ text: expanded ? 'Expanded' : 'Collapsed' }}
            accessibilityActions={[
              { name: 'increment', label: 'Expand' },
              { name: 'decrement', label: 'Collapse' },
            ]}
            onAccessibilityAction={(event) => {
              if (event.nativeEvent.actionName === 'increment')
                setExpanded(true);
              if (event.nativeEvent.actionName === 'decrement')
                setExpanded(false);
            }}
          >
            <View>
              <View style={styles.handle} />
              <View style={styles.listHeading}>
                <Text style={styles.listTitle}>Contractors</Text>
                <Text style={styles.resultCount}>
                  {contractors.length} found
                </Text>
              </View>
            </View>
          </TouchableRipple>
        </View>
        <ScrollView
          testID="contractor-list"
          style={[styles.list, { marginBottom: bottomInset }]}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
        >
          {contractors.length === 0 ? (
            <EmptyState
              title="No contractors found"
              message="Try a different search or filter."
            />
          ) : (
            contractors.map((item) => (
              <ContractorCard
                key={item.id}
                contractor={item}
                onView={onSelectContractor}
              />
            ))
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: FLAT_TOKENS.colors.surface },
  statusBarBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
  },
  searchPanel: {
    position: 'absolute',
    left: 16,
    right: 16,
  },
  transparentHeader: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    shadowOpacity: 0,
    elevation: 0,
  },
  input: {
    height: 48,
    backgroundColor: FLAT_TOKENS.colors.background,
    fontSize: 15,
  },
  inputOutline: { borderRadius: 12 },
  chipRow: { flexDirection: 'row', gap: 8, paddingVertical: 2 },
  mapLabel: {
    alignSelf: 'flex-start',
    color: FLAT_TOKENS.colors.navy,
    backgroundColor: FLAT_TOKENS.colors.surface,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 11,
    fontWeight: '600',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: FLAT_TOKENS.colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: FLAT_TOKENS.colors.muted,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 6,
  },
  listHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  list: { flex: 1 },
  listContent: { paddingHorizontal: 16, paddingBottom: 16 },
  listTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: FLAT_TOKENS.colors.navy,
  },
  resultCount: { fontSize: 12, color: FLAT_TOKENS.colors.muted },
});
