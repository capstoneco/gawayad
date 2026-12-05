import { Milestone, formatPhp } from '@gawa-yad/gawa-yad/domain';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { BottomAction } from '../components/BottomAction';
import { MilestoneRow } from '../components/MilestoneRow';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  milestones: Milestone[];
  onReleasePayment: (milestoneId: string) => void;
}

export function ApproveScreen({ milestones, onReleasePayment }: Props) {
  const activeMilestone = milestones.find((m) => m.status === 'For Approval');

  const handlePress = () => {
    if (!activeMilestone) return;
    onReleasePayment(activeMilestone.id);
    Alert.alert(
      'Sample milestone updated',
      `${activeMilestone.title} was marked paid in the sample. No payment was made.`,
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        testID="screen-content"
        contentContainerStyle={styles.content}
      >
        <View style={styles.banner}>
          <Text style={styles.bannerSub}>Approve Milestone</Text>
          <Text style={styles.bannerTitle}>
            {activeMilestone
              ? `${activeMilestone.title} Work`
              : 'No milestone awaiting review'}
          </Text>
          <Text style={styles.bannerSub}>
            Sample only · No payment will be made
          </Text>
        </View>

        <Text style={styles.subHeading}>Milestone Status</Text>
        {milestones.map((m) => (
          <MilestoneRow key={m.id} milestone={m} mode="approval" />
        ))}
      </ScrollView>
      <BottomAction
        disabled={!activeMilestone}
        onPress={handlePress}
        label={
          activeMilestone
            ? `Mark sample paid (${formatPhp(activeMilestone.amount)})`
            : 'No milestone awaiting review'
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: FLAT_TOKENS.colors.background,
  },
  content: { padding: 16 },
  banner: {
    backgroundColor: FLAT_TOKENS.colors.navy,
    padding: 16,
    borderRadius: FLAT_TOKENS.radius.lg,
    marginBottom: 12,
  },
  bannerSub: { color: FLAT_TOKENS.colors.gold, fontSize: 12 },
  bannerTitle: {
    color: FLAT_TOKENS.colors.surface,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
  },
  subHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: FLAT_TOKENS.colors.navy,
    marginVertical: 8,
  },
});
