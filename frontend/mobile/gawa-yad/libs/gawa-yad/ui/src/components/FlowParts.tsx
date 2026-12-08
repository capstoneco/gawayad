import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import { FLAT_TOKENS } from '../theme/flat-tokens';
import { ScreenHeader } from './ScreenHeader';

const { colors, spacing, radius, typography } = FLAT_TOKENS;

export function BackButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <TouchableRipple
      onPress={onPress}
      style={styles.back}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text style={styles.backText}>‹ {label}</Text>
    </TouchableRipple>
  );
}

export function FlowHeader({
  eyebrow,
  title,
  subtitle,
  badge,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  badge?: ReactNode;
}) {
  return (
    <ScreenHeader testID="screen-header" style={styles.header}>
      <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text>
      <Text style={styles.title}>{title}</Text>
      {subtitle !== undefined && (
        <Text style={styles.subtitle}>{subtitle}</Text>
      )}
      {badge}
    </ScreenHeader>
  );
}

export function InfoCard({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.card}>
      {title !== undefined && (
        <Text accessibilityRole="header" style={styles.cardTitle}>
          {title}
        </Text>
      )}
      {children}
    </View>
  );
}

export function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export function BulletList({
  items,
  emptyText = 'Not available',
}: {
  items: string[];
  emptyText?: string;
}) {
  if (items.length === 0) return <Text style={styles.body}>{emptyText}</Text>;
  return (
    <View style={styles.list}>
      {items.map((item) => (
        <Text key={item} style={styles.body}>
          • {item}
        </Text>
      ))}
    </View>
  );
}

export const flowStyles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
});

const styles = StyleSheet.create({
  back: {
    minHeight: FLAT_TOKENS.size.touchTarget,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  backText: { ...typography.heading, color: colors.navy },
  header: { padding: spacing.lg, gap: spacing.xs },
  eyebrow: { ...typography.caption, color: colors.muted, letterSpacing: 1 },
  title: { ...typography.title, color: colors.navy },
  subtitle: { ...typography.body, color: colors.muted },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cardTitle: { ...typography.heading, color: colors.navy },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  rowLabel: { ...typography.body, color: colors.muted },
  rowValue: {
    ...typography.body,
    color: colors.navy,
    fontWeight: '700',
    flexShrink: 1,
    textAlign: 'right',
  },
  list: { gap: spacing.xs },
  body: { ...typography.body, color: colors.navy },
});
