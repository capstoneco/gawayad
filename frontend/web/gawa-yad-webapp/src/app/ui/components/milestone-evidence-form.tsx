import { useState } from 'react';
import type {
  ProgressSubmission,
  ProjectMilestone,
} from '../../domain/models/contractor';
import styles from '../screens/contractor.module.scss';
import {
  TODAY,
  Field,
  TextArea,
  FileSelector,
  FileMetadataList,
} from './workspace-ui';

export function MilestoneEvidenceForm({
  kind,
  milestone,
  busy,
  onSubmit,
}: {
  kind: 'progress' | 'correction';
  milestone: Pick<ProjectMilestone, 'id' | 'title'>;
  busy: boolean;
  onSubmit: (
    input: Pick<ProgressSubmission, 'note' | 'date' | 'evidence'>,
  ) => void;
}) {
  const [note, setNote] = useState('');
  const [date, setDate] = useState(TODAY);
  const [evidence, setEvidence] = useState<ProgressSubmission['evidence']>([]);
  const correction = kind === 'correction';
  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({ note, date, evidence });
      }}
    >
      <h3>
        {correction
          ? 'Submit correction evidence'
          : 'Submit progress for review'}
      </h3>
      <TextArea
        label={
          correction
            ? `Correction summary for ${milestone.title}`
            : 'Progress summary'
        }
        value={note}
        onChange={setNote}
        required
      />
      <Field
        label={
          correction
            ? `Correction evidence date ${milestone.id}`
            : 'Evidence date'
        }
        type="date"
        value={date}
        max={TODAY}
        onChange={setDate}
        required
      />
      <FileSelector
        label={
          correction
            ? `Correction photos for ${milestone.title}`
            : 'Progress photo evidence'
        }
        multiple
        onFiles={setEvidence}
      />
      <FileMetadataList
        files={evidence}
        onRemove={(index) =>
          setEvidence((files) =>
            files.filter((_, fileIndex) => fileIndex !== index),
          )
        }
      />
      <button className={styles.primaryButton} type="submit" disabled={busy}>
        {correction
          ? 'Confirm reinspection request'
          : 'Submit completion request'}
      </button>
    </form>
  );
}
