import { useEffect, useRef, useState } from 'react';
import { formatMilestoneDate } from '../../../../../../mobile/gawa-yad-mobile/libs/gawa-yad/domain/src/utils/date.util';
import { ProjectDetails } from '../components/project-details';
import { MilestoneEvidenceForm } from '../components/milestone-evidence-form';
import { ProjectList, type ProjectFilter } from '../components/project-list';
import styles from './contractor.module.scss';
import type {
  ContractorProject,
  ContractorWorkspaceState,
  FileMetadata,
  ProjectMilestone,
} from '../../domain/models/contractor';
import {
  money,
  StatusBadge,
  Feedback,
  ScreenCard,
  SectionTitle,
  ProjectPicker,
  History,
} from '../components/workspace-ui';

type ProjectsScreenProps = {
  workspace: ContractorWorkspaceState;
  selectedProjectId: string;
  setSelectedProjectId: (id: string) => void;
  selectedMilestoneId: string;
  setSelectedMilestoneId: (id: string) => void;
  busy: boolean;
  feedback: string;
  onProgress: (
    projectId: string,
    milestoneId: string,
    input: { note: string; date: string; evidence: FileMetadata[] },
  ) => void;
};

export function ProjectsScreen({
  workspace,
  selectedProjectId,
  setSelectedProjectId,
  selectedMilestoneId,
  setSelectedMilestoneId,
  busy,
  feedback,
  onProgress,
}: ProjectsScreenProps) {
  const [projectFilter, setProjectFilter] =
    useState<ProjectFilter>('All projects');
  const [projectSearch, setProjectSearch] = useState('');
  const [showProjectDetails, setShowProjectDetails] = useState(false);
  const view = useRef<HTMLDivElement>(null);
  const project =
    workspace.projects.find(({ id }) => id === selectedProjectId) ??
    workspace.projects[0];
  const milestone = project?.milestones.find(
    ({ id }) => id === selectedMilestoneId,
  );

  useEffect(() => {
    view.current
      ?.querySelector<HTMLHeadingElement>(
        showProjectDetails && project?.id !== undefined ? 'h2' : 'h1',
      )
      ?.focus();
  }, [showProjectDetails, project?.id, milestone?.id]);

  function content() {
    if (!project)
      return (
        <ScreenCard>
          <div role="status" aria-live="polite">
            <h2>No assigned projects</h2>
            <p>
              Projects appear here when assigned to your contractor workspace.
            </p>
          </div>
        </ScreenCard>
      );
    if (!showProjectDetails)
      return (
        <ProjectList
          projects={workspace.projects}
          filter={projectFilter}
          onFilterChange={setProjectFilter}
          search={projectSearch}
          onSearchChange={setProjectSearch}
          onManageProject={(id) => {
            setSelectedProjectId(id);
            setSelectedMilestoneId('');
            setShowProjectDetails(true);
          }}
        />
      );
    return (
      <>
        <div className={styles.projectDetailToolbar}>
          <button
            type="button"
            className={styles.textButton}
            onClick={() => {
              setSelectedMilestoneId('');
              setShowProjectDetails(false);
            }}
          >
            ← Back to projects
          </button>
          <ProjectPicker
            projects={workspace.projects}
            selectedId={project.id}
            onSelect={(id) => {
              setSelectedProjectId(id);
              setSelectedMilestoneId('');
            }}
          />
        </div>
        {milestone ? (
          <MilestoneDetails
            project={project}
            milestone={milestone}
            onBack={() => setSelectedMilestoneId('')}
            busy={busy}
            feedback={feedback}
            onProgress={onProgress}
          />
        ) : (
          <ProjectDetails
            project={project}
            onMilestone={setSelectedMilestoneId}
          />
        )}
      </>
    );
  }

  return (
    <div ref={view} className={styles.projectView}>
      <SectionTitle
        title="My projects"
        description="View assigned projects, signed agreements, scope and milestone requirements."
      />
      {content()}
    </div>
  );
}

function MilestoneDetails({
  project,
  milestone,
  onBack,
  busy,
  feedback,
  onProgress,
}: {
  project: ContractorProject;
  milestone: ProjectMilestone;
  onBack: () => void;
  busy: boolean;
  feedback: string;
  onProgress: ProjectsScreenProps['onProgress'];
}) {
  return (
    <ScreenCard>
      <button type="button" className={styles.textButton} onClick={onBack}>
        ← Back to project details
      </button>
      <div className={styles.cardHeading}>
        <h2 tabIndex={-1}>{milestone.title}</h2>
        <StatusBadge>{milestone.status}</StatusBadge>
      </div>
      <p>
        Payment amount: {money(milestone.amount)} · Due{' '}
        {formatMilestoneDate(milestone.dueDate)} ·{' '}
        <span className={styles.mockLabel}>MOCK PAYMENT INFORMATION</span>
      </p>
      <h3>Required evidence</h3>
      <ul>
        {milestone.requiredEvidence.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h3>Progress history</h3>
      <History submissions={milestone} />
      {project.status !== 'Active' && milestone.status !== 'Paid' && (
        <p className={styles.muted}>
          Completion request unavailable: the project must be Active.
        </p>
      )}
      {milestone.status === 'Paid' && (
        <p className={styles.muted}>
          Paid milestones are read-only. No completion action is available.
        </p>
      )}
      {project.status === 'Active' && milestone.status === 'Pending' && (
        <MilestoneEvidenceForm
          key={project.id + ':' + milestone.id}
          kind="progress"
          milestone={milestone}
          busy={busy}
          onSubmit={(input) => onProgress(project.id, milestone.id, input)}
        />
      )}
      {feedback && (
        <Feedback error={feedback.startsWith('Error:')}>
          {feedback.replace(/^Error: /, '')}
        </Feedback>
      )}
    </ScreenCard>
  );
}
