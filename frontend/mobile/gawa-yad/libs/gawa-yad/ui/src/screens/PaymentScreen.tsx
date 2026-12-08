import {
  HomeownerMilestone,
  HomeownerProject,
  InspectionRecord,
  PAYMENT_EXPLANATIONS,
  PaymentRecord,
  formatPhp,
  formatTimestamp,
  getPaymentStatus,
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
import { PaymentStatusBadge } from '../components/ClosureParts';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  project: HomeownerProject;
  milestone?: HomeownerMilestone;
  inspection?: InspectionRecord;
  payment?: PaymentRecord;
  onBack: () => void;
}

// Read-only: homeowners can never mark a payment as paid.
export function PaymentScreen({
  project,
  milestone,
  inspection,
  payment,
  onBack,
}: Props) {
  if (!milestone) {
    return (
      <View style={flowStyles.content}>
        <BackButton label="Back to milestone" onPress={onBack} />
        <Text>Payment not available</Text>
      </View>
    );
  }
  const status = getPaymentStatus(milestone);
  const paid = status === 'Paid';
  const approved = status === 'Approved for Release' || paid;
  return (
    <ScrollView
      testID="screen-content"
      contentContainerStyle={flowStyles.content}
      style={{ backgroundColor: FLAT_TOKENS.colors.background }}
    >
      <BackButton label="Back to milestone" onPress={onBack} />
      <FlowHeader
        eyebrow="Payment details"
        title={milestone.title}
        subtitle={milestone.description}
        badge={<PaymentStatusBadge status={status} />}
      />
      <InfoCard title="Payment status">
        <Text>{PAYMENT_EXPLANATIONS[status]}</Text>
        <Text style={{ color: FLAT_TOKENS.colors.muted }}>
          Payments are released by an authorized payment partner, not by this
          app.
        </Text>
      </InfoCard>
      <InfoCard title="Summary">
        <InfoRow label="Project" value={project.name} />
        <InfoRow label="Contractor" value={project.contractorName} />
        <InfoRow label="Agreed amount" value={formatPhp(milestone.amount)} />
      </InfoCard>
      <InfoCard title="Verified work">
        <InfoRow
          label="Inspection"
          value={inspection?.status ?? 'Pending inspection'}
        />
      </InfoCard>
      <InfoCard title="Homeowner approval">
        <InfoRow
          label="Approval"
          value={
            approved
              ? payment?.approvedAt
                ? formatTimestamp(payment.approvedAt)
                : 'Approved'
              : 'Not approved'
          }
        />
      </InfoCard>
      <InfoCard title="Confirmed payment">
        {paid ? (
          <>
            {payment?.releasedAt && (
              <InfoRow
                label="Confirmed on"
                value={formatTimestamp(payment.releasedAt)}
              />
            )}
            {payment?.reference && (
              <InfoRow label="Reference" value={payment.reference} />
            )}
          </>
        ) : (
          <Text>No payment confirmation yet</Text>
        )}
      </InfoCard>
    </ScrollView>
  );
}
