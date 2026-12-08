import {
  HomeownerProject,
  ProgressUpdate,
  HomeownerMilestone,
  formatPhp,
  getProjectProgress,
} from '@gawa-yad/gawa-yad/domain';
import { ScrollView, View } from 'react-native';
import { Text } from 'react-native-paper';
import {
  FlowHeader,
  InfoCard,
  InfoRow,
  flowStyles,
} from '../components/FlowParts';
import {
  MilestoneCard,
  ProgressUpdateCard,
  ProjectProgressIndicator,
} from '../components/ProjectParts';
import { SecondaryButton } from '../components/SecondaryButton';
import { SectionHeader } from '../components/SectionHeader';
import { StatusBadge } from '../components/StatusBadge';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  project: HomeownerProject;
  milestones: HomeownerMilestone[];
  updates: ProgressUpdate[];
  onOpenMilestone: (id: string) => void;
  onOpenClosure: () => void;
}

function projectStatus(milestones: HomeownerMilestone[]) {
  if (milestones.length === 0) return 'Pending';
  if (milestones.every((m) => m.stage === 'Paid')) return 'Completed';
  if (milestones.every((m) => m.stage === 'Not started')) return 'Pending';
  return 'Active';
}

export function ProgressScreen({
  project,
  milestones,
  updates,
  onOpenMilestone,
  onOpenClosure,
}: Props) {
  const status = projectStatus(milestones);
  const waiting = milestones.filter(
    (m) => m.stage === 'Awaiting homeowner review',
  ).length;
  return (
    <ScrollView
      testID="screen-content"
      contentContainerStyle={flowStyles.content}
      style={{ backgroundColor: FLAT_TOKENS.colors.background }}
    >
      <FlowHeader
        eyebrow="Project workspace"
        title={project.name}
        subtitle="Sample project data"
        badge={
          <StatusBadge
            label={status}
            tone={
              status === 'Completed'
                ? 'success'
                : status === 'Active'
                  ? 'warning'
                  : 'neutral'
            }
          />
        }
      />
      <InfoCard title="Overview">
        <InfoRow label="Type" value={project.type} />
        <InfoRow label="Contractor" value={project.contractorName} />
        <InfoRow label="Schedule" value={`${project.timelineWeeks} weeks`} />
        <InfoRow label="Agreed cost" value={formatPhp(project.totalCost)} />
        <Text style={{ color: FLAT_TOKENS.colors.navy }}>{project.scope}</Text>
        <ProjectProgressIndicator percent={getProjectProgress(milestones)} />
      </InfoCard>
      <SectionHeader title="Milestones" />
      {waiting > 0 && (
        <Text style={{ color: FLAT_TOKENS.colors.warning }}>
          {waiting} awaiting your review
        </Text>
      )}
      {milestones.length === 0 ? (
        <InfoCard>
          <Text>No milestones available</Text>
        </InfoCard>
      ) : (
        <View style={{ gap: FLAT_TOKENS.spacing.sm }}>
          {milestones.map((m) => (
            <MilestoneCard
              key={m.id}
              milestone={m}
              onPress={() => onOpenMilestone(m.id)}
            />
          ))}
        </View>
      )}
      <SecondaryButton label="Project closure" onPress={onOpenClosure} />
      <SectionHeader title="Recent updates" />
      {updates.length === 0 ? (
        <InfoCard>
          <Text>No progress updates yet</Text>
        </InfoCard>
      ) : (
        updates
          .slice(0, 2)
          .map((u) => <ProgressUpdateCard key={u.id} update={u} />)
      )}
    </ScrollView>
  );
}
