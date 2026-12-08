import {
  Milestone,
  ProjectSummary,
  formatMilestoneDate,
  formatPhp,
} from '@gawa-yad/gawa-yad/domain';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  Button,
  Dialog,
  Portal,
  Surface,
  Text,
  TextInput,
  TouchableRipple,
} from 'react-native-paper';
import { ScreenHeader } from '../components/ScreenHeader';
import { FLAT_TOKENS } from '../theme/flat-tokens';

const colors = {
  navy: FLAT_TOKENS.colors.navy,
  gold: FLAT_TOKENS.colors.gold,
  background: FLAT_TOKENS.colors.background,
  white: FLAT_TOKENS.colors.surface,
  muted: FLAT_TOKENS.colors.muted,
  soft: FLAT_TOKENS.colors.chipBg,
  goldSoft: FLAT_TOKENS.colors.goldSoft,
};

const stages = ['Scope', 'Cost', 'Timeline', 'Contract', 'Start'];
const columnWidth = 72;

interface Props {
  project: ProjectSummary;
  milestones: Milestone[];
  onReviewApproval: () => void;
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <Surface style={styles.card} elevation={0}>
      {children}
    </Surface>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detail}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function MilestoneTimeline({ milestones }: { milestones: Milestone[] }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const selectedMilestone = milestones.find((item) => item.id === expandedId);

  if (milestones.length === 0) {
    return <Text style={styles.helper}>No milestones available.</Text>;
  }

  return (
    <>
      <Text style={styles.helper}>
        Target dates shown. Task durations and progress are not available.
      </Text>
      {selectedMilestone && (
        <Text style={styles.milestoneDetail} accessibilityLiveRegion="polite">
          {selectedMilestone.title} · Target:{' '}
          {formatMilestoneDate(selectedMilestone.dueDate)} ·{' '}
          {selectedMilestone.status} · {formatPhp(selectedMilestone.amount)}
        </Text>
      )}
      <ScrollView horizontal showsHorizontalScrollIndicator>
        <View>
          <View style={styles.timelineHeader}>
            <Text style={styles.timelineLabel}>MILESTONE</Text>
            {milestones.map((milestone) => (
              <Text key={milestone.id} style={styles.dateLabel}>
                {formatMilestoneDate(milestone.dueDate)}
              </Text>
            ))}
          </View>
          {milestones.map((milestone, index) => {
            const expanded = expandedId === milestone.id;
            return (
              <View key={milestone.id}>
                <TouchableRipple
                  onPress={() => setExpandedId(expanded ? null : milestone.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`${milestone.title}, ${milestone.status}, target ${formatMilestoneDate(milestone.dueDate)}`}
                  accessibilityState={{ expanded }}
                >
                  <View style={styles.timelineRow}>
                    <View style={styles.timelineLabel}>
                      <Text style={styles.milestoneTitle}>
                        {milestone.title}
                      </Text>
                      <Text style={styles.milestoneStatus}>
                        {milestone.status}
                      </Text>
                    </View>
                    {milestones.map((column, columnIndex) => (
                      <View key={column.id} style={styles.timelineCell}>
                        {columnIndex === index && (
                          <View
                            style={[
                              styles.marker,
                              milestone.status ===
                                'Awaiting homeowner review' &&
                                styles.markerReview,
                              milestone.status === 'Pending' &&
                                styles.markerPending,
                            ]}
                          />
                        )}
                      </View>
                    ))}
                  </View>
                </TouchableRipple>
              </View>
            );
          })}
        </View>
      </ScrollView>
      <Text style={styles.timelineHint}>
        Tap a milestone for details · Swipe to see dates
      </Text>
    </>
  );
}

export function ProgressScreen({
  project,
  milestones,
  onReviewApproval,
}: Props) {
  const [scope, setScope] = useState('');
  const [draftScope, setDraftScope] = useState('');
  const [editing, setEditing] = useState(false);
  const [approved, setApproved] = useState(false);

  const editScope = () => {
    setDraftScope(scope);
    setEditing(true);
  };

  const saveScope = () => {
    const nextScope = draftScope.trim();
    if (nextScope !== scope) {
      setScope(nextScope);
      setApproved(false);
    }
    setEditing(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        testID="screen-content"
        contentContainerStyle={styles.content}
      >
        <ScreenHeader testID="screen-header" style={styles.screenHeader}>
          <Text style={styles.eyebrow}>PROJECT WORKSPACE</Text>
          <Text style={styles.heading}>Scope & Timeline</Text>
          <Text style={styles.subtitle}>
            Sample project · Not linked to a contractor or booking
          </Text>
        </ScreenHeader>

        <Card>
          <View style={styles.rowBetween}>
            <View style={styles.flex}>
              <Text style={styles.cardEyebrow}>PROJECT TYPE</Text>
              <Text style={styles.projectTitle}>{project.title}</Text>
            </View>
            <Text style={styles.badge}>Sample</Text>
          </View>
          <Text style={styles.helper}>Project status not provided</Text>
          <View style={styles.progressHeading}>
            <Text style={styles.label}>Project Progress</Text>
            <Text style={styles.percent}>{project.progressPercent}%</Text>
          </View>
          <View
            style={styles.progress}
            accessibilityRole="progressbar"
            accessibilityLabel={`Project progress ${project.progressPercent}%`}
            accessibilityValue={{
              min: 0,
              max: 100,
              now: project.progressPercent,
            }}
          >
            <View
              style={[
                styles.progressFill,
                { width: `${project.progressPercent}%` },
              ]}
            />
          </View>
        </Card>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Project stages</Text>
          <Text style={styles.helper}>
            Stage completion is not tracked yet.
          </Text>
          <View
            style={styles.stages}
            accessible
            accessibilityLabel={`Project stages: ${stages.join(', ')}. Completion not tracked.`}
          >
            {stages.map((stage, index) => (
              <View key={stage} style={styles.stage}>
                <View style={styles.stageTop}>
                  {index > 0 && <View style={styles.stageLineLeft} />}
                  {index < stages.length - 1 && (
                    <View style={styles.stageLineRight} />
                  )}
                  <View style={styles.stageDot}>
                    <Text style={styles.stageNumber}>{index + 1}</Text>
                  </View>
                </View>
                <Text style={styles.stageLabel}>{stage}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Project timeline</Text>
          <Card>
            <MilestoneTimeline milestones={milestones} />
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Scope summary</Text>
          <Card>
            <Detail label="Work scope" value={scope || 'Not provided'} />
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Detail label="Total cost" value={formatPhp(project.totalCost)} />
              <Detail
                label="Timeline"
                value={`${project.timelineWeeks} weeks`}
              />
            </View>
            <View style={styles.divider} />
            <Detail label="Key deliverables" value="Not provided" />
          </Card>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.footerNote} accessibilityLiveRegion="polite">
          {approved
            ? 'Sample approved on this screen only. No agreement made.'
            : 'Sample only · No project agreement or payment is made.'}
        </Text>
        <View style={styles.actionRow}>
          <Button
            mode="outlined"
            onPress={editScope}
            style={styles.secondaryButton}
            contentStyle={styles.buttonContent}
            textColor={colors.navy}
            accessibilityLabel="Edit scope"
          >
            Edit
          </Button>
          <Button
            mode="outlined"
            onPress={() => setApproved(true)}
            disabled={approved}
            style={styles.secondaryButton}
            contentStyle={styles.buttonContent}
            textColor={colors.navy}
            accessibilityLabel={approved ? 'Sample approved' : 'Approve sample'}
          >
            {approved ? 'Approved' : 'Approve'}
          </Button>
        </View>
        <Button
          mode="contained"
          onPress={onReviewApproval}
          buttonColor={colors.gold}
          textColor={colors.navy}
          style={styles.primaryButton}
          contentStyle={styles.buttonContent}
          labelStyle={styles.buttonLabel}
          accessibilityHint="Opens the sample milestone review"
          accessibilityLabel="Continue to milestone review"
        >
          Continue
        </Button>
      </View>

      <Portal>
        <Dialog visible={editing} onDismiss={() => setEditing(false)}>
          <Dialog.Title>Edit sample scope</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.dialogHint}>
              Changes are temporary and do not update a real project.
            </Text>
            <TextInput
              label="Work scope"
              value={draftScope}
              onChangeText={setDraftScope}
              mode="outlined"
              multiline
              maxLength={500}
              accessibilityLabel="Work scope"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setEditing(false)}>Cancel</Button>
            <Button onPress={saveScope}>Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 24 },
  screenHeader: { padding: 16, marginBottom: 16 },
  eyebrow: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  heading: {
    color: colors.navy,
    fontSize: 24,
    fontWeight: '700',
    marginTop: 4,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 4,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: FLAT_TOKENS.radius.pill,
    padding: 16,
    shadowColor: colors.navy,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 1,
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
  cardEyebrow: { fontSize: 11, fontWeight: '700', color: colors.muted },
  projectTitle: {
    color: colors.navy,
    fontSize: 20,
    fontWeight: '700',
    marginTop: 4,
  },
  badge: {
    color: colors.navy,
    backgroundColor: colors.goldSoft,
    borderRadius: 16,
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 12,
    fontWeight: '700',
  },
  helper: { color: colors.muted, fontSize: 13, marginTop: 6 },
  progressHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 8,
  },
  label: { color: colors.navy, fontSize: 14, fontWeight: '600' },
  percent: { color: colors.navy, fontSize: 20, fontWeight: '800' },
  progress: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.soft,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: colors.gold },
  section: { marginTop: 24 },
  sectionTitle: {
    color: colors.navy,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  stages: { flexDirection: 'row', marginTop: 16 },
  stage: { flex: 1, alignItems: 'center' },
  stageTop: {
    height: 32,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageLineLeft: {
    position: 'absolute',
    right: '50%',
    width: '50%',
    height: 2,
    backgroundColor: colors.soft,
  },
  stageLineRight: {
    position: 'absolute',
    left: '50%',
    width: '50%',
    height: 2,
    backgroundColor: colors.soft,
  },
  stageDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageNumber: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  stageLabel: {
    color: colors.navy,
    fontSize: 11,
    marginTop: 8,
    textAlign: 'center',
  },
  timelineHeader: { flexDirection: 'row', alignItems: 'center', marginTop: 16 },
  timelineLabel: { width: 112, paddingRight: 8 },
  dateLabel: {
    width: columnWidth,
    color: colors.muted,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.soft,
  },
  milestoneTitle: { color: colors.navy, fontSize: 13, fontWeight: '700' },
  milestoneStatus: { color: colors.muted, fontSize: 11, marginTop: 2 },
  timelineCell: { width: columnWidth, alignItems: 'center' },
  marker: {
    width: 24,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.navy,
  },
  markerReview: { backgroundColor: colors.gold },
  markerPending: { backgroundColor: colors.muted },
  milestoneDetail: { color: colors.muted, fontSize: 12, paddingVertical: 10 },
  timelineHint: { color: colors.muted, fontSize: 12, marginTop: 12 },
  detail: { flex: 1 },
  detailLabel: { color: colors.muted, fontSize: 12, marginBottom: 4 },
  detailValue: { color: colors.navy, fontSize: 14, fontWeight: '600' },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.soft,
    marginVertical: 16,
  },
  summaryRow: { flexDirection: 'row', gap: 16 },
  footer: {
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.soft,
  },
  footerNote: {
    color: colors.muted,
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 8,
  },
  actionRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  secondaryButton: { flex: 1, borderRadius: 12, borderColor: colors.soft },
  primaryButton: { borderRadius: 12 },
  buttonContent: { minHeight: 44 },
  buttonLabel: { fontWeight: '700' },
  dialogHint: { color: colors.muted, fontSize: 13, marginBottom: 12 },
});
