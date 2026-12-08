import { useEffect, useRef, useState } from 'react';
import type { ContractorWorkspaceState } from '../../domain/models/contractor';
import { ClosureDetails } from '../components/closure-details';
import styles from './closure-screen.module.scss';

export function ClosureScreen({
  workspace,
  busy,
  feedback,
  onFeedback,
}: {
  workspace: ContractorWorkspaceState;
  busy: boolean;
  feedback: string;
  onFeedback: (
    projectId: string,
    input: { rating: number; comments: string },
  ) => void;
}) {
  const [selectedId, setSelectedId] = useState('');
  const view = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLButtonElement>(null);
  const lastOpened = useRef('');
  const feedbackProject = useRef('');
  const closed = workspace.projects.filter(({ status }) => status === 'Closed');
  const project = closed.find(({ id }) => id === selectedId);

  const visibleProjectId = project?.id;
  useEffect(() => {
    const target = visibleProjectId
      ? view.current?.querySelector<HTMLHeadingElement>('h2')
      : (returnFocus.current ??
        view.current?.querySelector<HTMLHeadingElement>('h1'));
    target?.focus();
  }, [visibleProjectId]);

  return (
    <div ref={view} className={styles.closure}>
      <header className={styles.hero}>
        <img src="/architecture.svg" alt="" width="720" height="500" />
        <div>
          <p className={styles.eyebrow}>Completed work</p>
          <h1 tabIndex={-1}>Closure</h1>
          <p>Handover details. Private feedback.</p>
        </div>
      </header>
      {project ? (
        <>
          <button
            type="button"
            className={styles.back}
            onClick={() => {
              feedbackProject.current = '';
              setSelectedId('');
            }}
          >
            ← Back to closure
          </button>
          <ClosureDetails
            key={project.id}
            project={project}
            busy={busy}
            feedback={feedbackProject.current === project.id ? feedback : ''}
            onFeedback={(id, input) => {
              feedbackProject.current = id;
              onFeedback(id, input);
            }}
          />
        </>
      ) : closed.length ? (
        <section aria-labelledby="closed-projects-heading">
          <div className={styles.listHeading}>
            <h2 id="closed-projects-heading">Closed projects</h2>
            <p>
              {closed.length} {closed.length === 1 ? 'project' : 'projects'}
            </p>
          </div>
          <ul className={styles.grid} aria-label="Closed projects">
            {closed.map((entry) => (
              <li key={entry.id}>
                <article className={styles.projectCard}>
                  <div className={styles.cover}>
                    <img
                      src="/architecture.svg"
                      alt=""
                      width="360"
                      height="160"
                      loading="lazy"
                      decoding="async"
                    />
                    <span className={styles.closedBadge}>Closed</span>
                    <span className={styles.illustration}>Illustration</span>
                  </div>
                  <div className={styles.cardBody}>
                    <h3>{entry.title}</h3>
                    <p className={styles.location}>{entry.location}</p>
                    <p className={styles.scope}>
                      {entry.scope[0] ?? 'No scope summary supplied.'}
                    </p>
                    <p className={styles.feedbackStatus}>
                      Private feedback{' '}
                      <strong>
                        {entry.feedback
                          ? 'Submitted'
                          : entry.feedbackEnabled
                            ? 'Available'
                            : 'Not enabled'}
                      </strong>
                    </p>
                  </div>
                  <button
                    ref={
                      lastOpened.current === entry.id ? returnFocus : undefined
                    }
                    type="button"
                    className={styles.openButton}
                    aria-label={'View closure for ' + entry.title}
                    onClick={() => {
                      lastOpened.current = entry.id;
                      setSelectedId(entry.id);
                    }}
                  >
                    View closure <span aria-hidden="true">→</span>
                  </button>
                </article>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className={styles.empty} role="status">
          <h2>No closed projects</h2>
          <p>Closure records appear here after project completion.</p>
        </section>
      )}
    </div>
  );
}
