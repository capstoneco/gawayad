import { useEffect, useRef } from 'react';
import type {
  ContractorWorkspaceState,
  FileMetadata,
} from '../../domain/models/contractor';
import {
  Feedback,
  ProjectPicker,
  StatusBadge,
} from '../components/workspace-ui';
import { InspectionMilestoneCard } from '../components/inspection-milestone-card';
import styles from './inspections-screen.module.scss';

export function InspectionsScreen({
  workspace,
  projectId,
  setProjectId,
  busy,
  feedback,
  onCorrection,
}: {
  workspace: ContractorWorkspaceState;
  projectId: string;
  setProjectId: (id: string) => void;
  busy: boolean;
  feedback: string;
  onCorrection: (
    projectId: string,
    milestoneId: string,
    input: { note: string; date: string; evidence: FileMetadata[] },
  ) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const submissionProject = useRef('');
  const project =
    workspace.projects.find(({ id }) => id === projectId) ??
    workspace.projects[0];
  useEffect(() => heading.current?.focus(), []);

  return (
    <div className={styles.inspections}>
      <header className={styles.heading}>
        <h1 ref={heading} tabIndex={-1}>
          Inspections
        </h1>
        <p>Milestones & findings</p>
      </header>
      {project ? (
        <>
          <section
            className={styles.projectHeader}
            aria-labelledby="inspection-project-title"
          >
            <div>
              <div className={styles.projectMeta}>
                <StatusBadge>{project.status}</StatusBadge>
                <span>
                  {project.milestones.length}{' '}
                  {project.milestones.length === 1 ? 'milestone' : 'milestones'}
                </span>
              </div>
              <h2 id="inspection-project-title">{project.title}</h2>
              <p>{project.location}</p>
            </div>
            <fieldset className={styles.picker} disabled={busy}>
              <ProjectPicker
                projects={workspace.projects}
                selectedId={project.id}
                onSelect={(id) => {
                  submissionProject.current = '';
                  setProjectId(id);
                }}
              />
            </fieldset>
          </section>
          <p className={styles.notice}>
            <span aria-hidden="true">i</span>Only the inspector can record a
            pass or rework decision. Submit corrections when requested.
          </p>
          {feedback && submissionProject.current === project.id && (
            <Feedback error={feedback.startsWith('Error:')}>
              {feedback.replace(/^Error: /, '')}
            </Feedback>
          )}
          {project.milestones.length ? (
            <ol className={styles.milestones} aria-label="Project milestones">
              {project.milestones.map((milestone, index) => (
                <li key={project.id + ':' + milestone.id}>
                  <InspectionMilestoneCard
                    milestone={milestone}
                    number={index + 1}
                    projectStatus={project.status}
                    busy={busy}
                    onCorrection={(input) => {
                      submissionProject.current = project.id;
                      onCorrection(project.id, milestone.id, input);
                    }}
                  />
                </li>
              ))}
            </ol>
          ) : (
            <section className={styles.empty} role="status">
              <h2>No milestones</h2>
              <p>
                Inspection records appear when milestones are supplied for this
                project.
              </p>
            </section>
          )}
        </>
      ) : (
        <section className={styles.empty} role="status">
          <h2>No inspection records</h2>
          <p>Inspection reports will appear for assigned projects.</p>
        </section>
      )}
    </div>
  );
}
