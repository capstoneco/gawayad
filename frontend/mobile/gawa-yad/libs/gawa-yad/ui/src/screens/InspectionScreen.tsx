import {
  HomeownerMilestone,
  InspectionRecord,
  formatMilestoneDate,
} from '@gawa-yad/gawa-yad/domain';
import { ScrollView, View } from 'react-native';
import { Text } from 'react-native-paper';
import {
  BackButton,
  BulletList,
  FlowHeader,
  InfoCard,
  InfoRow,
  flowStyles,
} from '../components/FlowParts';
import {
  EvidenceGallery,
  InspectionChecklist,
} from '../components/ProjectParts';
import { StatusBadge } from '../components/StatusBadge';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  milestone?: HomeownerMilestone;
  inspection?: InspectionRecord;
  onBack: () => void;
}

export function InspectionScreen({ milestone, inspection, onBack }: Props) {
  if (!milestone || !inspection) {
    return (
      <View style={flowStyles.content}>
        <BackButton label="Back to milestone" onPress={onBack} />
        <Text>Inspection report not available</Text>
      </View>
    );
  }
  const passed = inspection.status === 'Inspection passed';
  return (
    <ScrollView
      testID="screen-content"
      contentContainerStyle={flowStyles.content}
      style={{ backgroundColor: FLAT_TOKENS.colors.background }}
    >
      <BackButton label="Back to milestone" onPress={onBack} />
      <FlowHeader
        eyebrow="Inspection report"
        title={milestone.title}
        subtitle="Recorded by GawaYad. Results cannot be changed."
        badge={
          <StatusBadge
            label={inspection.status}
            tone={passed ? 'success' : 'danger'}
          />
        }
      />
      <InfoCard title="Summary">
        <InfoRow
          label="Date"
          value={
            inspection.date
              ? formatMilestoneDate(inspection.date)
              : 'Not available'
          }
        />
        <InfoRow
          label="Inspector"
          value={inspection.inspector ?? 'Not available'}
        />
      </InfoCard>
      <InfoCard title="Checklist">
        <InspectionChecklist items={inspection.checklist} />
      </InfoCard>
      <InfoCard title="Photos">
        {inspection.photos.length === 0 ? (
          <Text>Not available</Text>
        ) : (
          <EvidenceGallery photos={inspection.photos} />
        )}
      </InfoCard>
      <InfoCard title="Deficiencies">
        <BulletList items={inspection.deficiencies} emptyText="None found" />
      </InfoCard>
      <InfoCard title="Next steps">
        <BulletList
          items={inspection.correctiveActions}
          emptyText={passed ? 'No action needed' : 'Not available'}
        />
      </InfoCard>
    </ScrollView>
  );
}
