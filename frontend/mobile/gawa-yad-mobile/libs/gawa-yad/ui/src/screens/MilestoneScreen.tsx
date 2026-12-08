import {
  Concern,
  HomeownerMilestone,
  InspectionRecord,
  ProgressUpdate,
  formatMilestoneDate,
  formatPhp,
  formatTimestamp,
} from '@gawa-yad/gawa-yad/domain';
import { ScrollView, View } from 'react-native';
import { Text } from 'react-native-paper';
import {
  BackButton,
  FlowHeader,
  InfoCard,
  InfoRow,
  flowStyles,
} from '../components/FlowParts';
import {
  InspectionSummaryCard,
  MilestoneActions,
  MilestoneStatusBadge,
  ProgressUpdateCard,
} from '../components/ProjectParts';
import { SecondaryButton } from '../components/SecondaryButton';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  milestone?: HomeownerMilestone;
  updates: ProgressUpdate[];
  inspection?: InspectionRecord;
  concerns: Concern[];
  onApprove: (id: string) => string | null;
  onRaiseConcern: (id: string) => void;
  onOpenInspection: () => void;
  onOpenPayment: () => void;
  onBack: () => void;
}

const paymentLabel = (m: HomeownerMilestone) =>
  m.stage === 'Paid' ? 'Paid' : 'Not paid';

const approvalLabel = (m: HomeownerMilestone) =>
  m.stage === 'Approved for release' || m.stage === 'Paid'
    ? 'Approved'
    : 'Not approved';

export function MilestoneScreen({
  milestone,
  updates,
  inspection,
  concerns,
  onApprove,
  onRaiseConcern,
  onOpenInspection,
  onOpenPayment,
  onBack,
}: Props) {
  if (!milestone) {
    return (
      <View style={flowStyles.content}>
        <BackButton label="Back to project" onPress={onBack} />
        <Text>Milestone not available</Text>
      </View>
    );
  }
  const latest = updates[0];
  const concern = concerns.find((c) => c.milestoneId === milestone.id);

  return (
    <ScrollView
      testID="screen-content"
      contentContainerStyle={flowStyles.content}
      style={{ backgroundColor: FLAT_TOKENS.colors.background }}
    >
      <BackButton label="Back to project" onPress={onBack} />
      <FlowHeader
        eyebrow="Milestone"
        title={milestone.title}
        subtitle={milestone.description}
        badge={<MilestoneStatusBadge stage={milestone.stage} />}
      />
      <InfoCard title="Details">
        <InfoRow label="Amount" value={formatPhp(milestone.amount)} />
        <InfoRow
          label="Target date"
          value={formatMilestoneDate(milestone.dueDate)}
        />
        <InfoRow
          label="Contractor progress"
          value={latest ? formatTimestamp(latest.submittedAt) : 'Not available'}
        />
        <InfoRow
          label="Inspection"
          value={inspection?.status ?? 'Pending inspection'}
        />
        <InfoRow label="Your approval" value={approvalLabel(milestone)} />
        <InfoRow label="Payment" value={paymentLabel(milestone)} />
      </InfoCard>
      <SecondaryButton label="View payment details" onPress={onOpenPayment} />
      <Text
        accessibilityRole="header"
        style={{
          ...FLAT_TOKENS.typography.heading,
          color: FLAT_TOKENS.colors.navy,
        }}
      >
        Progress updates
      </Text>
      {updates.length === 0 ? (
        <InfoCard>
          <Text>No progress submitted yet</Text>
        </InfoCard>
      ) : (
        updates.map((u) => <ProgressUpdateCard key={u.id} update={u} />)
      )}
      <InspectionSummaryCard
        inspection={inspection}
        onOpen={onOpenInspection}
      />
      {concern && (
        <InfoCard title="Your concern">
          <Text>{concern.description}</Text>
          <Text>
            GawaYad will coordinate the resolution. Payment release is on hold.
          </Text>
        </InfoCard>
      )}
      <MilestoneActions
        milestone={milestone}
        inspection={inspection}
        concerns={concerns}
        onApprove={() => onApprove(milestone.id)}
        onConcern={() => onRaiseConcern(milestone.id)}
      />
    </ScrollView>
  );
}
