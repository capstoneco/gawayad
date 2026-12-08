import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { FLAT_TOKENS } from '../theme/flat-tokens';

export type StatusTone = 'success' | 'warning' | 'neutral' | 'danger';

const TONES: Record<StatusTone, { background: string; color: string }> = {
  success: {
    background: FLAT_TOKENS.colors.successSoft,
    color: FLAT_TOKENS.colors.success,
  },
  warning: {
    background: FLAT_TOKENS.colors.goldSoft,
    color: FLAT_TOKENS.colors.warning,
  },
  neutral: {
    background: FLAT_TOKENS.colors.chipBg,
    color: FLAT_TOKENS.colors.muted,
  },
  danger: {
    background: FLAT_TOKENS.colors.dangerSoft,
    color: FLAT_TOKENS.colors.danger,
  },
};

// The label carries the meaning; color is only reinforcement.
export function StatusBadge({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: StatusTone;
}) {
  const { background, color } = TONES[tone];
  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: FLAT_TOKENS.radius.sm,
    paddingHorizontal: FLAT_TOKENS.spacing.sm,
    paddingVertical: 2,
  },
  text: FLAT_TOKENS.typography.caption,
});
