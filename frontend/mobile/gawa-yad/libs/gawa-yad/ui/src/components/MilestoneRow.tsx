import {
  Milestone,
  formatMilestoneDate,
  formatPhp,
} from '@gawa-yad/gawa-yad/domain';
import { StyleSheet, View } from 'react-native';
import { Surface, Text } from 'react-native-paper';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  milestone: Milestone;
  mode: 'timeline' | 'approval';
}

export function MilestoneRow({ milestone, mode }: Props) {
  const dot =
    milestone.status === 'Paid'
      ? '🟢'
      : milestone.status === 'Awaiting homeowner review'
        ? '🟡'
        : '⚪';

  return (
    <Surface style={styles.card} elevation={0}>
      <View>
        <Text style={styles.title}>{milestone.title}</Text>
        <Text style={styles.sub}>
          {mode === 'timeline'
            ? `Target: ${formatMilestoneDate(milestone.dueDate)}`
            : `${milestone.status} • ${formatPhp(milestone.amount)}`}
        </Text>
      </View>

      {mode === 'timeline' ? (
        <Text
          style={[
            styles.badge,
            milestone.status === 'Paid' && styles.badgePaid,
            milestone.status === 'Awaiting homeowner review' &&
              styles.badgeReview,
          ]}
        >
          {milestone.status}
        </Text>
      ) : (
        <Text style={styles.dot}>{dot}</Text>
      )}
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: FLAT_TOKENS.colors.surface,
    padding: 14,
    borderRadius: FLAT_TOKENS.radius.md,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 15, fontWeight: '700', color: FLAT_TOKENS.colors.navy },
  sub: { fontSize: 12, color: FLAT_TOKENS.colors.muted, marginTop: 3 },
  badge: { fontSize: 12, fontWeight: '700', color: FLAT_TOKENS.colors.muted },
  badgePaid: { color: FLAT_TOKENS.colors.success },
  badgeReview: { color: FLAT_TOKENS.colors.warning },
  dot: { fontSize: 16 },
});
