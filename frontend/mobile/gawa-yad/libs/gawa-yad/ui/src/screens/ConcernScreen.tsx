import { HomeownerMilestone, formatPhp } from '@gawa-yad/gawa-yad/domain';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Text, TextInput } from 'react-native-paper';
import {
  BackButton,
  FlowHeader,
  InfoCard,
  InfoRow,
  flowStyles,
} from '../components/FlowParts';
import { PrimaryButton } from '../components/PrimaryButton';
import { SecondaryButton } from '../components/SecondaryButton';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  milestone?: HomeownerMilestone;
  onSubmit: (id: string, description: string) => string | null;
  onViewMilestone: () => void;
  onBack: () => void;
}

type Step = 'write' | 'review' | 'done';

export function ConcernScreen({
  milestone,
  onSubmit,
  onViewMilestone,
  onBack,
}: Props) {
  const [text, setText] = useState('');
  const [step, setStep] = useState<Step>('write');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!milestone) {
    return (
      <View style={flowStyles.content}>
        <BackButton label="Back to project" onPress={onBack} />
        <Text>Milestone not available</Text>
      </View>
    );
  }

  const review = () => {
    if (!text.trim()) {
      setError('Describe your concern to continue');
      return;
    }
    setError(null);
    setStep('review');
  };

  const submit = () => {
    if (submitting) return;
    setSubmitting(true);
    const failure = onSubmit(milestone.id, text);
    if (failure) {
      setError(failure);
      setSubmitting(false);
      setStep('write');
      return;
    }
    setStep('done');
  };

  return (
    <ScrollView
      testID="screen-content"
      contentContainerStyle={flowStyles.content}
      style={{ backgroundColor: FLAT_TOKENS.colors.background }}
    >
      {step !== 'done' && (
        <BackButton label="Back to milestone" onPress={onBack} />
      )}
      <FlowHeader
        eyebrow="Raise a concern"
        title={milestone.title}
        subtitle={formatPhp(milestone.amount)}
      />
      {step === 'write' && (
        <InfoCard title="Your concern">
          <TextInput
            label="Describe your concern"
            value={text}
            onChangeText={setText}
            mode="outlined"
            multiline
            maxLength={500}
            error={error !== null}
            accessibilityLabel="Describe your concern"
          />
          {error !== null && (
            <Text style={{ color: FLAT_TOKENS.colors.danger }}>{error}</Text>
          )}
          <PrimaryButton label="Review concern" onPress={review} />
        </InfoCard>
      )}
      {step === 'review' && (
        <InfoCard title="Review">
          <InfoRow label="Milestone" value={milestone.title} />
          <Text style={{ color: FLAT_TOKENS.colors.navy }}>{text.trim()}</Text>
          <Text style={{ color: FLAT_TOKENS.colors.muted }}>
            Submitting puts this milestone on hold. Payment release stays
            blocked until resolved.
          </Text>
          <PrimaryButton
            label="Submit concern"
            onPress={submit}
            disabled={submitting}
          />
          <SecondaryButton label="Edit" onPress={() => setStep('write')} />
        </InfoCard>
      )}
      {step === 'done' && (
        <InfoCard title="Concern submitted">
          <Text style={{ color: FLAT_TOKENS.colors.navy }}>{text.trim()}</Text>
          <Text style={{ color: FLAT_TOKENS.colors.muted }}>
            The milestone is On hold / dispute. GawaYad will coordinate the
            resolution.
          </Text>
          <PrimaryButton label="View milestone" onPress={onViewMilestone} />
        </InfoCard>
      )}
    </ScrollView>
  );
}
