import {
  Concern,
  HomeownerMilestone,
  InspectionRecord,
  MilestoneStage,
  ProgressUpdate,
  formatMilestoneDate,
  formatPhp,
  formatTimestamp,
  getApprovalEligibility,
} from '@gawa-yad/gawa-yad/domain';
import { useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, View } from 'react-native';
import {
  Button,
  Dialog,
  Portal,
  Text,
  TouchableRipple,
} from 'react-native-paper';
import { FLAT_TOKENS } from '../theme/flat-tokens';
import { PrimaryButton } from './PrimaryButton';
import { SecondaryButton } from './SecondaryButton';
import { StatusBadge, StatusTone } from './StatusBadge';
import { BulletList, InfoCard, InfoRow } from './FlowParts';

const { colors, spacing, radius, typography } = FLAT_TOKENS;

const STAGE_TONE: Record<MilestoneStage, StatusTone> = {
  'Not started': 'neutral',
  Submitted: 'neutral',
  'Under inspection': 'warning',
  'Rework required': 'danger',
  'Awaiting homeowner review': 'warning',
  'Approved for release': 'success',
  'On hold / dispute': 'danger',
  Paid: 'success',
};

// The stage label is always shown; the tone only reinforces it.
export function MilestoneStatusBadge({ stage }: { stage: MilestoneStage }) {
  return <StatusBadge label={stage} tone={STAGE_TONE[stage]} />;
}

export function ProjectProgressIndicator({
  percent,
}: {
  percent: number | null;
}) {
  if (percent === null) {
    return <Text style={styles.muted}>Progress not available</Text>;
  }
  return (
    <View>
      <View style={styles.rowBetween}>
        <Text style={styles.label}>Project progress</Text>
        <Text style={styles.percent}>{percent}%</Text>
      </View>
      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityLabel={`Project progress ${percent}%`}
        accessibilityValue={{ min: 0, max: 100, now: percent }}
      >
        <View style={[styles.fill, { width: `${percent}%` }]} />
      </View>
      <Text style={styles.muted}>Based on milestones confirmed as paid</Text>
    </View>
  );
}

export function MilestoneCard({
  milestone,
  onPress,
}: {
  milestone: HomeownerMilestone;
  onPress: () => void;
}) {
  return (
    <TouchableRipple
      onPress={onPress}
      style={styles.card}
      accessibilityRole="button"
      accessibilityLabel={`${milestone.title}, ${milestone.stage}, target ${formatMilestoneDate(milestone.dueDate)}`}
    >
      <View style={styles.rowBetween}>
        <View style={styles.flex}>
          <Text style={styles.cardTitle}>{milestone.title}</Text>
          <Text style={styles.muted}>
            Target {formatMilestoneDate(milestone.dueDate)} ·{' '}
            {formatPhp(milestone.amount)}
          </Text>
        </View>
        <MilestoneStatusBadge stage={milestone.stage} />
      </View>
    </TouchableRipple>
  );
}

export function EvidenceGallery({ photos }: { photos: string[] }) {
  const [open, setOpen] = useState<string | null>(null);
  if (photos.length === 0) return null;
  return (
    <>
      <View style={styles.gallery}>
        {photos.map((uri, index) => (
          <Pressable
            key={uri}
            onPress={() => setOpen(uri)}
            accessibilityRole="imagebutton"
            accessibilityLabel={`View photo ${index + 1}`}
          >
            <Image source={{ uri }} style={styles.thumb} />
          </Pressable>
        ))}
      </View>
      <Modal
        visible={open !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(null)}
      >
        <Pressable
          style={styles.viewer}
          onPress={() => setOpen(null)}
          accessibilityRole="button"
          accessibilityLabel="Close photo"
        >
          {open !== null && (
            <Image
              source={{ uri: open }}
              style={styles.full}
              resizeMode="contain"
            />
          )}
        </Pressable>
      </Modal>
    </>
  );
}

export function ProgressUpdateCard({ update }: { update: ProgressUpdate }) {
  return (
    <InfoCard>
      <Text style={styles.muted}>{formatTimestamp(update.submittedAt)}</Text>
      <Text style={styles.body}>{update.description}</Text>
      <EvidenceGallery photos={update.photos} />
      {update.documents.length > 0 && <BulletList items={update.documents} />}
      {update.completionRequested && (
        <StatusBadge label="Completion requested" tone="neutral" />
      )}
    </InfoCard>
  );
}

export function InspectionChecklist({
  items,
}: {
  items: InspectionRecord['checklist'];
}) {
  if (items.length === 0)
    return <Text style={styles.muted}>Not available</Text>;
  return (
    <View style={styles.list}>
      {items.map(({ item, passed }) => (
        <Text key={item} style={styles.body}>
          {passed ? '✓ Passed' : '✗ Needs correction'} · {item}
        </Text>
      ))}
    </View>
  );
}

export function InspectionSummaryCard({
  inspection,
  onOpen,
}: {
  inspection?: InspectionRecord;
  onOpen?: () => void;
}) {
  const status = inspection?.status ?? 'Pending inspection';
  return (
    <InfoCard title="Inspection">
      <StatusBadge
        label={status}
        tone={
          status === 'Inspection passed'
            ? 'success'
            : status === 'Deficiencies found'
              ? 'danger'
              : 'neutral'
        }
      />
      {inspection?.date !== undefined && (
        <InfoRow
          label="Inspected"
          value={formatMilestoneDate(inspection.date)}
        />
      )}
      {onOpen && inspection && (
        <SecondaryButton label="View inspection report" onPress={onOpen} />
      )}
    </InfoCard>
  );
}

export function ApprovalConfirmationDialog({
  milestone,
  visible,
  onConfirm,
  onDismiss,
}: {
  milestone: HomeownerMilestone;
  visible: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
}) {
  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss}>
        <Dialog.Title>Approve milestone</Dialog.Title>
        <Dialog.Content>
          <Text style={styles.body}>
            {milestone.title} · {formatPhp(milestone.amount)}
          </Text>
          <Text style={styles.muted}>
            Approval may authorize payment release through the payment partner.
            It does not mark the milestone as paid.
          </Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={onDismiss}>Cancel</Button>
          <Button onPress={onConfirm}>Confirm approval</Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

// Actions appear only when the milestone is eligible for homeowner review.
export function MilestoneActions({
  milestone,
  inspection,
  concerns,
  onApprove,
  onConcern,
}: {
  milestone: HomeownerMilestone;
  inspection?: InspectionRecord;
  concerns: Concern[];
  onApprove: () => string | null;
  onConcern: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { eligible, reason } = getApprovalEligibility(
    milestone,
    inspection,
    concerns,
  );

  if (!eligible) return <Text style={styles.muted}>{reason}</Text>;
  return (
    <View style={styles.actions}>
      {error !== null && <Text style={styles.error}>{error}</Text>}
      <PrimaryButton
        label="Approve Milestone"
        onPress={() => setConfirming(true)}
      />
      <SecondaryButton label="Raise a Concern" onPress={onConcern} />
      <ApprovalConfirmationDialog
        milestone={milestone}
        visible={confirming}
        onDismiss={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          setError(onApprove());
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    minHeight: FLAT_TOKENS.size.touchTarget,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  flex: { flex: 1 },
  cardTitle: { ...typography.heading, color: colors.navy },
  label: { ...typography.label, color: colors.navy },
  percent: { ...typography.heading, color: colors.navy },
  muted: { ...typography.body, color: colors.muted },
  body: { ...typography.body, color: colors.navy },
  success: { ...typography.body, color: colors.success },
  error: { ...typography.body, color: colors.danger },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.chipBg,
    marginVertical: spacing.sm,
    overflow: 'hidden',
  },
  fill: { height: 8, backgroundColor: colors.gold },
  gallery: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  thumb: {
    width: 88,
    height: 64,
    borderRadius: radius.sm,
    backgroundColor: colors.chipBg,
  },
  viewer: {
    flex: 1,
    backgroundColor: 'rgba(11,37,69,0.92)',
    justifyContent: 'center',
  },
  full: { width: '100%', height: '80%' },
  list: { gap: spacing.xs },
  actions: { gap: spacing.sm },
});
