import {
  AgreementSetup,
  Contractor,
  formatPhp,
  getAgreementStatus,
  Quotation,
} from '@gawa-yad/gawa-yad/domain';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import {
  BackButton,
  BulletList,
  FlowHeader,
  flowStyles,
  InfoCard,
  InfoRow,
} from '../components/FlowParts';
import { EmptyState } from '../components/FeedbackState';
import { PrimaryButton } from '../components/PrimaryButton';
import { StatusBadge } from '../components/StatusBadge';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  contractor?: Contractor;
  quotation?: Quotation;
  setup: AgreementSetup;
  onViewProject: () => void;
  onBack: () => void;
}

export function AgreementScreen({
  contractor,
  quotation,
  setup,
  onViewProject,
  onBack,
}: Props) {
  if (!contractor || !quotation) {
    return (
      <View style={styles.container}>
        <EmptyState
          title="No contractor selected"
          message="Select a contractor from a quotation first."
          actionLabel="Back"
          onAction={onBack}
        />
      </View>
    );
  }
  const status = getAgreementStatus(setup);

  return (
    <View style={styles.container}>
      <ScrollView
        testID="screen-content"
        contentContainerStyle={flowStyles.content}
      >
        <BackButton label="Back to quotation" onPress={onBack} />
        <FlowHeader
          eyebrow="Agreement"
          title={contractor.name}
          subtitle="Review scope, schedule and milestones before work starts."
          badge={
            <StatusBadge
              label={status}
              tone={status === 'Active' ? 'success' : 'warning'}
            />
          }
        />
        <InfoCard title="Agreement">
          <InfoRow
            label="Agreed quotation"
            value={formatPhp(quotation.amount)}
          />
          <InfoRow label="Schedule" value={quotation.schedule} />
          <InfoRow
            label="Signed document"
            value={setup.agreementConfirmed ? 'Signed' : 'Awaiting setup'}
          />
          <InfoRow
            label="Payment arrangement"
            value={
              setup.paymentArrangementConfirmed ? 'Confirmed' : 'Awaiting setup'
            }
          />
          <InfoRow label="Payment terms" value="Awaiting setup" />
        </InfoCard>
        <InfoCard title="Scope">
          <Text style={styles.body}>{quotation.scope}</Text>
          <Text style={styles.label}>Inclusions</Text>
          <BulletList items={quotation.inclusions} />
          <Text style={styles.label}>Exclusions</Text>
          <BulletList items={quotation.exclusions} />
        </InfoCard>
        <InfoCard title="Milestones">
          {quotation.milestones.map((m, i) => (
            <View key={m.id} style={styles.milestone}>
              <InfoRow
                label={`${i + 1}. ${m.title}`}
                value={formatPhp(m.amount)}
              />
              <Text style={styles.detail}>{m.description}</Text>
              <Text style={styles.detail}>Evidence: {m.evidence}</Text>
            </View>
          ))}
          <InfoRow label="Total" value={formatPhp(quotation.amount)} />
        </InfoCard>
      </ScrollView>
      <View style={styles.footer}>
        <PrimaryButton
          testID="bottom-action"
          label="View project"
          onPress={onViewProject}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: FLAT_TOKENS.colors.background },
  body: { ...FLAT_TOKENS.typography.body, color: FLAT_TOKENS.colors.navy },
  label: { ...FLAT_TOKENS.typography.label, color: FLAT_TOKENS.colors.muted },
  milestone: { gap: FLAT_TOKENS.spacing.xs },
  detail: { ...FLAT_TOKENS.typography.label, color: FLAT_TOKENS.colors.muted },
  footer: {
    backgroundColor: FLAT_TOKENS.colors.surface,
    paddingHorizontal: FLAT_TOKENS.spacing.lg,
    paddingVertical: FLAT_TOKENS.spacing.sm,
  },
});
