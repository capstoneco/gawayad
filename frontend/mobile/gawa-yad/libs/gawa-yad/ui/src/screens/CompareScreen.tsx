import { Contractor, formatPhp, Quotation } from '@gawa-yad/gawa-yad/domain';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  BackButton,
  FlowHeader,
  flowStyles,
  InfoCard,
  InfoRow,
} from '../components/FlowParts';
import { EmptyState } from '../components/FeedbackState';
import { PrimaryButton } from '../components/PrimaryButton';
import { StatusBadge } from '../components/StatusBadge';
import { FLAT_TOKENS } from '../theme/flat-tokens';
import { Text } from 'react-native-paper';

interface Props {
  contractors: Contractor[];
  quotations: Quotation[];
  onViewQuotation: (quotationId: string) => void;
  onBack: () => void;
}

export function CompareScreen({
  contractors,
  quotations,
  onViewQuotation,
  onBack,
}: Props) {
  const items = quotations.flatMap((quotation) => {
    const contractor = contractors.find((c) => c.id === quotation.contractorId);
    return contractor ? [{ contractor, quotation }] : [];
  });

  return (
    <View style={styles.container}>
      <ScrollView
        testID="screen-content"
        contentContainerStyle={flowStyles.content}
      >
        <BackButton label="Back to profile" onPress={onBack} />
        <FlowHeader
          eyebrow="Shortlist"
          title="Compare contractors"
          subtitle="Same fields for each contractor. No scores or rankings."
        />
        {items.length === 0 && (
          <EmptyState
            title="No shortlisted contractors yet"
            message="GawaYad will add screened contractors to your shortlist."
          />
        )}
        {items.map(({ contractor, quotation }) => (
          <InfoCard key={contractor.id}>
            <Text style={styles.name}>{contractor.name}</Text>
            <StatusBadge
              label={
                contractor.verified === true
                  ? 'Screened by GawaYad'
                  : 'Screening not available'
              }
              tone={contractor.verified === true ? 'success' : 'neutral'}
            />
            <InfoRow label="Category" value={contractor.specialty} />
            <InfoRow
              label="Experience"
              value={
                contractor.experienceYears === undefined
                  ? 'Not available'
                  : `${contractor.experienceYears} years`
              }
            />
            <InfoRow
              label="Portfolio"
              value={
                contractor.sampleProjects?.length
                  ? `${contractor.sampleProjects.length} sample projects`
                  : 'Not available'
              }
            />
            <InfoRow label="Quotation" value={formatPhp(quotation.amount)} />
            <InfoRow label="Schedule" value={quotation.schedule} />
            <InfoRow
              label="Inclusions"
              value={quotation.inclusions.join(', ')}
            />
            <InfoRow
              label="Exclusions"
              value={quotation.exclusions.join(', ')}
            />
            <PrimaryButton
              label="View quotation"
              accessibilityLabel={`View quotation from ${contractor.name}`}
              onPress={() => onViewQuotation(quotation.id)}
            />
          </InfoCard>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: FLAT_TOKENS.colors.background },
  name: { ...FLAT_TOKENS.typography.heading, color: FLAT_TOKENS.colors.navy },
});
