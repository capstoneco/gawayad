import {
  ClosureState,
  HomeownerMilestone,
  HomeownerProject,
  formatPhp,
  getOutstandingPunchItems,
  getPaymentStatus,
} from '@gawa-yad/gawa-yad/domain';
import { ScrollView } from 'react-native';
import { Text } from 'react-native-paper';
import {
  BackButton,
  FlowHeader,
  InfoCard,
  InfoRow,
  flowStyles,
} from '../components/FlowParts';
import { PaymentStatusCard, PunchListItem } from '../components/ClosureParts';
import { PrimaryButton } from '../components/PrimaryButton';
import { SectionHeader } from '../components/SectionHeader';
import { StatusBadge } from '../components/StatusBadge';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  project: HomeownerProject;
  milestones: HomeownerMilestone[];
  closure: ClosureState;
  onOpenPayment: (milestoneId: string) => void;
  onFeedback: () => void;
  onBack: () => void;
}

export function ClosureScreen({
  project,
  milestones,
  closure,
  onOpenPayment,
  onFeedback,
  onBack,
}: Props) {
  const outstanding = getOutstandingPunchItems(closure.punchList);
  const resolved = closure.punchList.filter((i) => i.status === 'Resolved');
  const completed = milestones.filter((m) => m.stage === 'Paid').length;
  return (
    <ScrollView
      testID="screen-content"
      contentContainerStyle={flowStyles.content}
      style={{ backgroundColor: FLAT_TOKENS.colors.background }}
    >
      <BackButton label="Back to project" onPress={onBack} />
      <FlowHeader
        eyebrow="Project closure"
        title={project.name}
        subtitle="Closure is confirmed by GawaYad once all agreed conditions are met."
        badge={
          <StatusBadge
            label={closure.closed ? 'Closed' : 'Not yet closed'}
            tone={closure.closed ? 'success' : 'warning'}
          />
        }
      />
      <InfoCard title="Summary">
        <InfoRow label="Contractor" value={project.contractorName} />
        <InfoRow label="Agreed cost" value={formatPhp(project.totalCost)} />
        <InfoRow
          label="Milestones paid"
          value={`${completed} of ${milestones.length}`}
        />
      </InfoCard>
      <InfoCard title="Final inspection">
        <InfoRow label="Result" value={closure.finalInspection.status} />
        {closure.finalInspection.notes && (
          <Text>{closure.finalInspection.notes}</Text>
        )}
      </InfoCard>
      <InfoCard title="Turnover">
        <InfoRow label="Status" value={closure.turnover} />
      </InfoCard>
      <SectionHeader title={`Punch list (${outstanding.length} outstanding)`} />
      {closure.punchList.length === 0 ? (
        <InfoCard>
          <Text>No punch-list items</Text>
        </InfoCard>
      ) : (
        <>
          {outstanding.map((i) => (
            <PunchListItem key={i.id} item={i} />
          ))}
          {resolved.map((i) => (
            <PunchListItem key={i.id} item={i} />
          ))}
        </>
      )}
      <SectionHeader title="Milestone payments" />
      {milestones.map((m) => (
        <PaymentStatusCard
          key={m.id}
          title={m.title}
          amount={formatPhp(m.amount)}
          status={getPaymentStatus(m)}
          onPress={() => onOpenPayment(m.id)}
        />
      ))}
      {closure.closed ? (
        closure.feedback ? (
          <Text>Thank you, your feedback was submitted.</Text>
        ) : (
          <PrimaryButton label="Give feedback" onPress={onFeedback} />
        )
      ) : (
        <Text style={{ color: FLAT_TOKENS.colors.muted }}>
          Feedback opens after your project is closed.
        </Text>
      )}
    </ScrollView>
  );
}
