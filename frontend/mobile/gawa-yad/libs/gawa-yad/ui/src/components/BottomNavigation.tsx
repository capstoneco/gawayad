import type { ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppIcon, IconName } from './AppIcon';
import { FLAT_TOKENS } from '../theme/flat-tokens';

export interface NavItem<Key extends string> {
  key: Key;
  label: string;
  icon: IconName;
}

interface Props<Key extends string> {
  items: NavItem<Key>[];
  activeKey: Key;
  onChange: (key: Key) => void;
  // Overlay the content instead of reserving space below it.
  overlay?: boolean;
  background?: ReactNode;
}

export function BottomNavigation<Key extends string>({
  items,
  activeKey,
  onChange,
  overlay = false,
  background,
}: Props<Key>) {
  const ios = Platform.OS === 'ios';
  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        ios && styles.iosSafeArea,
        overlay && styles.overlay,
      ]}
      edges={['bottom']}
    >
      <View
        testID="main-tab-bar"
        accessibilityRole="tablist"
        style={[styles.bar, ios && styles.iosBar]}
      >
        {ios && background}
        {items.map((item) => {
          const active = item.key === activeKey;
          const color = active
            ? FLAT_TOKENS.colors.navy
            : FLAT_TOKENS.colors.muted;
          return (
            <TouchableRipple
              key={item.key}
              style={styles.item}
              onPress={() => onChange(item.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={item.label}
            >
              <View
                style={[
                  styles.itemContent,
                  ios && active && styles.iosItemActive,
                ]}
              >
                <AppIcon name={item.icon} size={ios ? 24 : 20} color={color} />
                <Text
                  style={[
                    styles.label,
                    ios && styles.iosLabel,
                    active && styles.labelActive,
                  ]}
                >
                  {item.label}
                </Text>
              </View>
            </TouchableRipple>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: FLAT_TOKENS.colors.surface },
  iosSafeArea: { backgroundColor: FLAT_TOKENS.colors.background },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
  },
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: FLAT_TOKENS.colors.surface,
    paddingVertical: FLAT_TOKENS.spacing.xs,
    borderTopWidth: 1,
    borderTopColor: FLAT_TOKENS.colors.chipBg,
  },
  iosBar: {
    backgroundColor: 'transparent',
    minHeight: 49,
    marginHorizontal: FLAT_TOKENS.spacing.lg,
    marginVertical: FLAT_TOKENS.spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: FLAT_TOKENS.colors.border,
    borderRadius: FLAT_TOKENS.radius.nav,
    shadowColor: FLAT_TOKENS.colors.navy,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
  },
  item: { flex: 1, minHeight: 48 },
  itemContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  iosItemActive: {
    backgroundColor: 'rgba(11, 37, 69, 0.08)',
    borderRadius: 22,
  },
  label: { ...FLAT_TOKENS.typography.caption, color: FLAT_TOKENS.colors.muted },
  iosLabel: { fontSize: 10, fontWeight: '500' },
  labelActive: { color: FLAT_TOKENS.colors.navy, fontWeight: '800' },
});
