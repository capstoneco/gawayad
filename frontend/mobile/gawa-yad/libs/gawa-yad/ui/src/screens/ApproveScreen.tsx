import {
  HomeownerMilestone,
  HomeownerProject,
  ProjectState,
  formatPhp,
} from '@gawa-yad/gawa-yad/domain';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { Text } from 'react-native-paper';
import { EmptyState } from '../components/FeedbackState';
import {
  FlowHeader,
  InfoCard,
  InfoRow,
  flowStyles,
} from '../components/FlowParts';
import {
  InspectionSummaryCard,
  MilestoneActions,
} from '../components/ProjectParts';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  project: HomeownerProject;
  state: ProjectState;
  onApprove: (id: string) => string | null;
  onRaiseConcern: (id: string) => void;
  onOpenInspection: (id: string) => void;
}

export function ApproveScreen({
  project,
  state,
  onApprove,
  onRaiseConcern,
  onOpenInspection,
}: Props) {
  const [notice, setNotice] = useState<string | null>(null);
  const pending = state.milestones.filter(
    (m: HomeownerMilestone) => m.stage === 'Awaiting homeowner review',
  );

  const approve = (id: string) => {
    const failure = onApprove(id);
    setNotice(
      failure ??
        'Milestone approved. Payment is released only when the payment partner confirms it.',
    );
    return failure;
  };

  return (
    <ScrollView
      testID="screen-content"
      contentContainerStyle={flowStyles.content}
      style={{ backgroundColor: FLAT_TOKENS.colors.background }}
    >
      <FlowHeader
        eyebrow="Approve"
        title="Awaiting your review"
        subtitle={project.name}
      />
      {notice !== null && (
        <Text
          style={{ color: FLAT_TOKENS.colors.success }}
          accessibilityLiveRegion="polite"
        >
          {notice}
        </Text>
      )}
      {pending.length === 0 ? (
        <EmptyState
          title="No approvals pending"
          message="Milestones appear here once inspection passes."
        />
      ) : (
        pending.map((m) => {
          const inspection = state.inspections.find(
            (i) => i.milestoneId === m.id,
          );
          return (
            <InfoCard key={m.id} title={m.title}>
              <InfoRow label="Project" value={project.name} />
              <InfoRow label="Contractor" value={project.contractorName} />
              <InfoRow label="Amount" value={formatPhp(m.amount)} />
              <InspectionSummaryCard
                inspection={inspection}
                onOpen={() => onOpenInspection(m.id)}
              />
              <MilestoneActions
                milestone={m}
                inspection={inspection}
                concerns={state.concerns}
                onApprove={() => approve(m.id)}
                onConcern={() => onRaiseConcern(m.id)}
              />
            </InfoCard>
          );
        })
      )}
    </ScrollView>
  );
}
