import {
  FEEDBACK_FIELDS,
  FeedbackAnswers,
  canGiveFeedback,
  ClosureState,
  validateFeedback,
} from '@gawa-yad/gawa-yad/domain';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { Text, TextInput } from 'react-native-paper';
import { RatingField } from '../components/ClosureParts';
import { EmptyState } from '../components/FeedbackState';
import {
  BackButton,
  FlowHeader,
  InfoCard,
  flowStyles,
} from '../components/FlowParts';
import { PrimaryButton } from '../components/PrimaryButton';
import { FLAT_TOKENS } from '../theme/flat-tokens';

interface Props {
  closure: ClosureState;
  onSubmit: (answers: Partial<FeedbackAnswers>) => string | null;
  onBack: () => void;
}

export function FeedbackScreen({ closure, onSubmit, onBack }: Props) {
  const [answers, setAnswers] = useState<Partial<FeedbackAnswers>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = () => {
    const found = validateFeedback(answers);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    setSubmitError(onSubmit(answers));
    setBusy(false);
  };

  const body = closure.feedback ? (
    <InfoCard title="Thank you">
      <Text>Your feedback was submitted. It is private to GawaYad.</Text>
    </InfoCard>
  ) : !canGiveFeedback(closure) ? (
    <EmptyState
      title="Feedback not available"
      message="Feedback opens after your project is closed."
    />
  ) : (
    <>
      <Text style={{ color: FLAT_TOKENS.colors.muted }}>
        Your feedback is private to GawaYad and is not published.
      </Text>
      {FEEDBACK_FIELDS.map(({ key, label }) => (
        <RatingField
          key={key}
          label={label}
          value={answers[key]}
          error={errors[key]}
          onChange={(value) => setAnswers((a) => ({ ...a, [key]: value }))}
        />
      ))}
      <TextInput
        mode="outlined"
        multiline
        label="Comments (optional)"
        value={answers.comments ?? ''}
        onChangeText={(comments) => setAnswers((a) => ({ ...a, comments }))}
      />
      {submitError !== null && (
        <Text
          accessibilityRole="alert"
          style={{ color: FLAT_TOKENS.colors.danger }}
        >
          {submitError}
        </Text>
      )}
      <PrimaryButton label="Submit feedback" onPress={submit} disabled={busy} />
    </>
  );

  return (
    <ScrollView
      testID="screen-content"
      contentContainerStyle={flowStyles.content}
      style={{ backgroundColor: FLAT_TOKENS.colors.background }}
    >
      <BackButton label="Back to closure" onPress={onBack} />
      <FlowHeader eyebrow="Feedback" title="How did we do?" />
      {body}
    </ScrollView>
  );
}
