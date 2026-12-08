import { Contractor, formatPhp, Quotation } from '@gawa-yad/gawa-yad/domain';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Dialog, Portal, Text } from 'react-native-paper';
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
import { SecondaryButton } from '../components/SecondaryButton';
import { StatusBadge } from '../components/StatusBadge';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  quotations: Quotation[];
  quotationId: string | null;
  contractors: Contractor[];
  selectedQuotationId: string | null;
  onNavigate: (quotationId: string) => void;
  onConfirmSelection: (quotationId: string) => void;
  onReviewAgreement: () => void;
  onBack: () => void;
}

export function QuotationScreen({
  quotations,
  quotationId,
  contractors,
  selectedQuotationId,
  onNavigate,
  onConfirmSelection,
  onReviewAgreement,
  onBack,
}: Props) {
  const [confirming, setConfirming] = useState(false);
  const index = quotations.findIndex((q) => q.id === quotationId);
  const quotation = quotations[index];
  const contractor = contractors.find((c) => c.id === quotation?.contractorId);

  if (!quotation || !contractor) {
    return (
      <View style={styles.container}>
        <EmptyState
          title="Quotation not available"
          actionLabel="Back"
          onAction={onBack}
        />
      </View>
    );
  }

  const chosen = selectedQuotationId === quotation.id;
  const prev = quotations[index - 1];
  const next = quotations[index + 1];

  return (
    <View style={styles.container}>
      <ScrollView
        testID="screen-content"
        contentContainerStyle={flowStyles.content}
      >
        <BackButton label="Back to comparison" onPress={onBack} />
        <FlowHeader
          eyebrow={`Quotation ${index + 1} of ${quotations.length}`}
          title={contractor.name}
          subtitle={`${contractor.specialty} contractor`}
          badge={
            contractor.verified === true ? (
              <StatusBadge label="Screened by GawaYad" tone="success" />
            ) : undefined
          }
        />
        {chosen && (
          <View accessibilityRole="alert" style={styles.success}>
            <Text style={styles.successTitle}>Contractor selected</Text>
            <Text style={styles.successText}>
              Next, review the agreement. Work and payment are not authorized
              yet.
            </Text>
          </View>
        )}
        <InfoCard title="Price and schedule">
          <InfoRow label="Quotation" value={formatPhp(quotation.amount)} />
          <InfoRow label="Schedule" value={quotation.schedule} />
        </InfoCard>
        <InfoCard title="Scope of work">
          <Text style={styles.body}>{quotation.scope}</Text>
        </InfoCard>
        <InfoCard title="Inclusions">
          <BulletList items={quotation.inclusions} />
        </InfoCard>
        <InfoCard title="Exclusions">
          <BulletList items={quotation.exclusions} />
        </InfoCard>
        <View style={styles.pager}>
          <View style={styles.pagerItem}>
            <SecondaryButton
              label="Previous"
              accessibilityLabel="Previous quotation"
              disabled={!prev}
              onPress={() => prev && onNavigate(prev.id)}
            />
          </View>
          <View style={styles.pagerItem}>
            <SecondaryButton
              label="Next"
              accessibilityLabel="Next quotation"
              disabled={!next}
              onPress={() => next && onNavigate(next.id)}
            />
          </View>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        {chosen ? (
          <PrimaryButton
            testID="bottom-action"
            label="Review agreement"
            onPress={onReviewAgreement}
          />
        ) : (
          <PrimaryButton
            testID="bottom-action"
            label="Select contractor"
            onPress={() => setConfirming(true)}
          />
        )}
      </View>
      <Portal>
        <Dialog visible={confirming} onDismiss={() => setConfirming(false)}>
          <Dialog.Title>Select {contractor.name}?</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.body}>
              Quotation: {formatPhp(quotation.amount)} · {quotation.schedule}
            </Text>
            <Text style={styles.note}>
              Selecting a contractor does not authorize work or payment. Both
              stay on hold until the agreement and payment arrangement are
              confirmed.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <SecondaryButton
              label="Cancel"
              onPress={() => setConfirming(false)}
            />
            <PrimaryButton
              label="Confirm selection"
              onPress={() => {
                onConfirmSelection(quotation.id);
                setConfirming(false);
              }}
            />
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: FLAT_TOKENS.colors.background },
  body: { ...FLAT_TOKENS.typography.body, color: FLAT_TOKENS.colors.navy },
  note: {
    ...FLAT_TOKENS.typography.body,
    color: FLAT_TOKENS.colors.muted,
    marginTop: FLAT_TOKENS.spacing.sm,
  },
  success: {
    backgroundColor: FLAT_TOKENS.colors.successSoft,
    borderRadius: FLAT_TOKENS.radius.lg,
    padding: FLAT_TOKENS.spacing.lg,
  },
  successTitle: {
    ...FLAT_TOKENS.typography.heading,
    color: FLAT_TOKENS.colors.success,
  },
  successText: {
    ...FLAT_TOKENS.typography.body,
    color: FLAT_TOKENS.colors.navy,
  },
  pager: { flexDirection: 'row', gap: FLAT_TOKENS.spacing.sm },
  pagerItem: { flex: 1 },
  footer: {
    backgroundColor: FLAT_TOKENS.colors.surface,
    paddingHorizontal: FLAT_TOKENS.spacing.lg,
    paddingVertical: FLAT_TOKENS.spacing.sm,
  },
});
