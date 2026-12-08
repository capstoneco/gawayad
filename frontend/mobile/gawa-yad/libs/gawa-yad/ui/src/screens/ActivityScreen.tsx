import { ActivityEvent } from '@gawa-yad/gawa-yad/domain';
import { ScrollView } from 'react-native';
import { ActivityNotificationCard } from '../components/ClosureParts';
import { EmptyState } from '../components/FeedbackState';
import { BackButton, FlowHeader, flowStyles } from '../components/FlowParts';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  events: ActivityEvent[];
  onOpen: (event: ActivityEvent) => void;
  onBack: () => void;
}

export function ActivityScreen({ events, onOpen, onBack }: Props) {
  const unread = events.filter((e) => !e.read).length;
  const sorted = [...events].sort((a, b) =>
    b.timestamp.localeCompare(a.timestamp),
  );
  return (
    <ScrollView
      testID="screen-content"
      contentContainerStyle={flowStyles.content}
      style={{ backgroundColor: FLAT_TOKENS.colors.background }}
    >
      <BackButton label="Back to home" onPress={onBack} />
      <FlowHeader
        eyebrow="Activity"
        title="Project updates"
        subtitle={`${unread} unread · Sample activity data`}
      />
      {sorted.length === 0 ? (
        <EmptyState title="No activity yet" />
      ) : (
        sorted.map((e) => (
          <ActivityNotificationCard
            key={e.id}
            event={e}
            onPress={() => onOpen(e)}
          />
        ))
      )}
    </ScrollView>
  );
}
