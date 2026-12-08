import { useId, useRef, useState } from 'react';
import type { ContractorProject } from '../../domain/models/contractor';
import { Feedback } from './workspace-ui';
import shared from '../screens/contractor.module.scss';
import styles from '../screens/closure-screen.module.scss';

export function ClosureDetails({
  project,
  busy,
  feedback,
  onFeedback,
}: {
  project: ContractorProject;
  busy: boolean;
  feedback: string;
  onFeedback: (
    projectId: string,
    input: { rating: number; comments: string },
  ) => void;
}) {
  const [rating, setRating] = useState('5');
  const [comments, setComments] = useState('');
  const [error, setError] = useState('');
  const commentsId = useId();
  const commentsField = useRef<HTMLTextAreaElement>(null);

  return (
    <div className={styles.detailGrid}>
      <section className={styles.panel} aria-labelledby="closure-project-title">
        <header className={styles.detailHeading}>
          <span className={styles.closedBadge}>Closed</span>
          <h2 id="closure-project-title" tabIndex={-1}>
            {project.title}
          </h2>
          <p className={styles.location}>{project.location}</p>
        </header>
        <dl className={styles.records}>
          <div>
            <dt>Final inspection</dt>
            <dd>{project.finalInspection || 'Not supplied.'}</dd>
          </div>
          <div>
            <dt>Punch list</dt>
            <dd>{project.punchList || 'Not supplied.'}</dd>
          </div>
          <div>
            <dt>Turnover</dt>
            <dd>{project.turnover || 'Not supplied.'}</dd>
          </div>
        </dl>
        <a
          className={styles.agreement}
          href={project.agreementHref}
          target="_blank"
          rel="noreferrer"
        >
          View sample agreement
        </a>
      </section>
      <section
        className={styles.panel}
        aria-labelledby="closure-feedback-heading"
      >
        <h2 id="closure-feedback-heading">Private feedback</h2>
        {project.feedback ? (
          <Feedback>
            Private feedback submitted on {project.feedback.date}. It is not a
            public rating or ranking.
          </Feedback>
        ) : project.feedbackEnabled ? (
          <form
            className={styles.form}
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (!comments.trim()) {
                setError('Write a short comment.');
                commentsField.current?.focus();
                return;
              }
              setError('');
              onFeedback(project.id, {
                rating: Number(rating),
                comments: comments.trim(),
              });
            }}
          >
            <p id={commentsId + '-hint'} className={styles.hint}>
              Private to this demo. Not a public review.
            </p>
            <label className={shared.field}>
              <span>Overall experience</span>
              <select
                value={rating}
                disabled={busy}
                onChange={(event) => setRating(event.currentTarget.value)}
              >
                <option value="5">5 — Excellent</option>
                <option value="4">4 — Good</option>
                <option value="3">3 — Okay</option>
                <option value="2">2 — Needs improvement</option>
                <option value="1">1 — Poor</option>
              </select>
            </label>
            <div className={shared.field}>
              <label htmlFor={commentsId}>Feedback</label>
              <textarea
                ref={commentsField}
                id={commentsId}
                rows={4}
                required
                disabled={busy}
                value={comments}
                aria-invalid={Boolean(error) || undefined}
                aria-describedby={commentsId + (error ? '-error' : '-hint')}
                onChange={(event) => {
                  setComments(event.currentTarget.value);
                  setError('');
                }}
              />
              {error && (
                <small
                  className={styles.validationError}
                  id={commentsId + '-error'}
                  role="alert"
                >
                  {error}
                </small>
              )}
            </div>
            <button
              className={shared.primaryButton}
              type="submit"
              disabled={busy}
            >
              Submit feedback
            </button>
          </form>
        ) : (
          <p className={styles.hint}>
            Feedback is not enabled for this project.
          </p>
        )}
        {feedback.startsWith('Error:') && (
          <Feedback error>{feedback.replace(/^Error: /, '')}</Feedback>
        )}
      </section>
    </div>
  );
}
