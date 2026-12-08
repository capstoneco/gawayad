import {
  ActivityEvent,
  PaymentStatus,
  PunchItem,
  formatTimestamp,
} from '@gawa-yad/gawa-yad/domain';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableRipple } from 'react-native-paper';
import { FLAT_TOKENS } from '../theme/flat-tokens';
import { InfoCard } from './FlowParts';
import { EvidenceGallery } from './ProjectParts';
import { StatusBadge, StatusTone } from './StatusBadge';

const { colors, spacing, radius, typography } = FLAT_TOKENS;

const PAYMENT_TONE: Record<PaymentStatus, StatusTone> = {
  'Awaiting Verification': 'neutral',
  'Awaiting Homeowner Approval': 'warning',
  'Approved for Release': 'warning',
  'On Hold / Dispute': 'danger',
  Paid: 'success',
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <StatusBadge label={status} tone={PAYMENT_TONE[status]} />;
}

export function PaymentStatusCard({
  title,
  amount,
  status,
  onPress,
}: {
  title: string;
  amount: string;
  status: PaymentStatus;
  onPress?: () => void;
}) {
  return (
    <TouchableRipple
      onPress={onPress}
      disabled={!onPress}
      style={styles.card}
      accessibilityRole="button"
      accessibilityLabel={`${title} payment, ${status}`}
    >
      <View style={styles.rowBetween}>
        <View style={styles.flex}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.muted}>{amount}</Text>
        </View>
        <PaymentStatusBadge status={status} />
      </View>
    </TouchableRipple>
  );
}

const PUNCH_TONE = {
  Open: 'danger',
  'In progress': 'warning',
  Resolved: 'success',
} as const;

export function PunchListItem({ item }: { item: PunchItem }) {
  return (
    <InfoCard>
      <View style={styles.rowBetween}>
        <Text style={[styles.title, styles.flex]}>{item.description}</Text>
        <StatusBadge label={item.status} tone={PUNCH_TONE[item.status]} />
      </View>
      {item.milestoneId !== undefined && (
        <Text style={styles.muted}>
          Milestone {item.milestoneId.toUpperCase()}
        </Text>
      )}
      {item.resolution !== undefined && (
        <Text style={styles.body}>{item.resolution}</Text>
      )}
      {item.evidence.length > 0 && <EvidenceGallery photos={item.evidence} />}
    </InfoCard>
  );
}

export function ActivityNotificationCard({
  event,
  onPress,
}: {
  event: ActivityEvent;
  onPress: () => void;
}) {
  return (
    <TouchableRipple
      onPress={onPress}
      style={styles.card}
      accessibilityRole="button"
      accessibilityLabel={`${event.title}, ${event.read ? 'read' : 'unread'}`}
    >
      <View style={styles.gap}>
        <View style={styles.rowBetween}>
          <Text style={[styles.title, styles.flex]}>{event.title}</Text>
          <StatusBadge
            label={event.read ? 'Read' : 'Unread'}
            tone={event.read ? 'neutral' : 'warning'}
          />
        </View>
        <Text style={styles.body}>{event.description}</Text>
        <Text style={styles.muted}>
          {event.project} · {formatTimestamp(event.timestamp)}
        </Text>
      </View>
    </TouchableRipple>
  );
}

export function RatingField({
  label,
  value,
  error,
  onChange,
}: {
  label: string;
  value?: number;
  error?: string;
  onChange: (value: number) => void;
}) {
  return (
    <View style={styles.gap}>
      <Text style={styles.title}>{label}</Text>
      <View style={styles.rating}>
        {[1, 2, 3, 4, 5].map((n) => (
          <TouchableRipple
            key={n}
            onPress={() => onChange(n)}
            style={[styles.ratingOption, value === n && styles.ratingSelected]}
            accessibilityRole="radio"
            accessibilityState={{ selected: value === n }}
            accessibilityLabel={`${label} ${n} of 5`}
          >
            <Text style={styles.title}>{n}</Text>
          </TouchableRipple>
        ))}
      </View>
      {error !== undefined && (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  flex: { flex: 1 },
  gap: { gap: spacing.xs },
  title: { ...typography.heading, color: colors.navy },
  body: { ...typography.body, color: colors.navy },
  muted: { ...typography.body, color: colors.muted },
  error: { ...typography.label, color: colors.danger },
  rating: { flexDirection: 'row', gap: spacing.sm },
  ratingOption: {
    minWidth: FLAT_TOKENS.size.touchTarget,
    minHeight: FLAT_TOKENS.size.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ratingSelected: { backgroundColor: colors.gold, borderColor: colors.gold },
});
