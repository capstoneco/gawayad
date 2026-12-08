import { useEffect, useId, useRef, useState } from 'react';
import type {
  ProgressSubmission,
  ProjectMilestone,
  ProjectStatus,
} from '../../domain/models/contractor';
import { MilestoneEvidenceForm } from './milestone-evidence-form';
import { InspectionHistory } from './inspection-history';
import { money, StatusBadge } from './workspace-ui';
import styles from '../screens/inspections-screen.module.scss';

export function InspectionMilestoneCard({
  milestone,
  number,
  projectStatus,
  busy,
  onCorrection,
}: {
  milestone: ProjectMilestone;
  number: number;
  projectStatus: ProjectStatus;
  busy: boolean;
  onCorrection: (
    input: Pick<ProgressSubmission, 'note' | 'date' | 'evidence'>,
  ) => void;
}) {
  const [historyOpen, setHistoryOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLDivElement>(null);
  const canCorrect =
    projectStatus === 'Active' && milestone.status === 'Rework required';
  const report = milestone.inspections[milestone.inspections.length - 1];
  const hasHistory =
    milestone.inspections.length > 0 || milestone.submissions.length > 0;

  useEffect(() => {
    if (editing) {
      if (canCorrect)
        form.current?.querySelector<HTMLTextAreaElement>('textarea')?.focus();
      else {
        setEditing(false);
        heading.current?.focus();
      }
    }
  }, [editing, canCorrect]);

  return (
    <article className={styles.milestone} aria-labelledby={id + '-title'}>
      <header className={styles.cardHeader}>
        <span className={styles.number} aria-hidden="true">
          {number}
        </span>
        <div className={styles.cardIntro}>
          <div className={styles.cardTitle}>
            <h2 ref={heading} id={id + '-title'} tabIndex={-1}>
              {milestone.title}
            </h2>
            <StatusBadge>{milestone.status}</StatusBadge>
          </div>
          <dl className={styles.facts}>
            <div>
              <dt>Due</dt>
              <dd>
                <time dateTime={milestone.dueDate}>{milestone.dueDate}</time>
              </dd>
            </div>
            <div>
              <dt>Amount</dt>
              <dd>{money(milestone.amount)}</dd>
            </div>
          </dl>
        </div>
        {canCorrect && (
          <button
            className={styles.fixButton}
            type="button"
            disabled={busy}
            aria-expanded={editing}
            aria-controls={id + '-correction'}
            aria-label={
              (editing ? 'Cancel corrections for ' : 'Add corrections for ') +
              milestone.title
            }
            onClick={() => setEditing(!editing)}
          >
            {editing ? 'Cancel' : 'Fix'}
          </button>
        )}
      </header>
      {report?.deficiency && milestone.status !== 'Paid' && (
        <div className={canCorrect ? styles.rework : styles.finding}>
          <h3>{canCorrect ? 'Correction needed' : 'Recorded finding'}</h3>
          <p>{report.deficiency}</p>
          {report.correction && (
            <p>
              <strong>Required correction:</strong> {report.correction}
            </p>
          )}
        </div>
      )}
      {hasHistory ? (
        <>
          <button
            className={styles.historyToggle}
            type="button"
            id={id + '-history-toggle'}
            aria-label={'Reports & history for ' + milestone.title}
            aria-expanded={historyOpen}
            aria-controls={id + '-history'}
            onClick={() => setHistoryOpen(!historyOpen)}
          >
            <span>Reports & history</span>
            <span className={styles.historyCount}>
              {milestone.inspections.length}{' '}
              {milestone.inspections.length === 1 ? 'report' : 'reports'} ·{' '}
              {milestone.submissions.length}{' '}
              {milestone.submissions.length === 1
                ? 'submission'
                : 'submissions'}
            </span>
            <span aria-hidden="true">{historyOpen ? '−' : '+'}</span>
          </button>
          <div
            id={id + '-history'}
            className={styles.history}
            role="region"
            aria-labelledby={id + '-history-toggle'}
            hidden={!historyOpen}
          >
            {historyOpen && <InspectionHistory milestone={milestone} />}
          </div>
        </>
      ) : (
        <p className={styles.noReport}>
          No inspection report is available for this milestone.
        </p>
      )}
      {canCorrect && (
        <div
          ref={form}
          id={id + '-correction'}
          className={styles.correction}
          hidden={!editing}
        >
          {editing && (
            <MilestoneEvidenceForm
              kind="correction"
              milestone={milestone}
              busy={busy}
              onSubmit={onCorrection}
            />
          )}
        </div>
      )}
    </article>
  );
}
