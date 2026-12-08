import { ScrollView } from 'react-native';
import { Text } from 'react-native-paper';
import {
  BackButton,
  FlowHeader,
  InfoCard,
  flowStyles,
} from '../components/FlowParts';
import { FLAT_TOKENS } from '../theme/flat-tokens';

// Support contact details are intentionally omitted until GawaYad provides them.
const SECTIONS = [
  {
    title: 'Contractor screening',
    body: 'GawaYad verifies contractors before they appear on your shortlist.',
  },
  {
    title: 'Milestone approval',
    body: 'After an inspection passes, you approve the milestone or raise a concern.',
  },
  {
    title: 'Payment release',
    body: 'Approval does not complete payment. An authorized partner releases it and confirms it. This app never moves money.',
  },
  {
    title: 'Concerns and disputes',
    body: 'A concern puts payment on hold. GawaYad coordinates the resolution with you and the contractor.',
  },
  {
    title: 'Contact GawaYad support',
    body: 'Support contact details will be provided by GawaYad.',
  },
];

export function HelpScreen({ onBack }: { onBack: () => void }) {
  return (
    <ScrollView
      testID="screen-content"
      contentContainerStyle={flowStyles.content}
      style={{ backgroundColor: FLAT_TOKENS.colors.background }}
    >
      <BackButton label="Back" onPress={onBack} />
      <FlowHeader eyebrow="Help" title="Help and support" />
      {SECTIONS.map((s) => (
        <InfoCard key={s.title} title={s.title}>
          <Text>{s.body}</Text>
        </InfoCard>
      ))}
    </ScrollView>
  );
}
