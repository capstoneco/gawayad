import styles from './contractor.module.scss';
import type {
  ContractorSection,
  ContractorWorkspaceState,
} from '../../domain/models/contractor';
import {
  ScreenCard,
  SectionTitle,
  StatusBadge,
} from '../components/workspace-ui';

export function OverviewScreen({
  workspace,
  onNavigate,
}: {
  workspace: ContractorWorkspaceState;
  onNavigate: (section: ContractorSection) => void;
}) {
  const profileIsDraft = workspace.profile.profileStatus === 'Draft';
  const screeningNeedsAction =
    workspace.screeningStatus === 'Draft' ||
    workspace.screeningStatus === 'More information required';
  const nextSection: ContractorSection = profileIsDraft
    ? 'Profile'
    : screeningNeedsAction
      ? 'Screening'
      : 'Opportunities';
  const nextAction =
    nextSection === 'Profile'
      ? 'Complete your profile'
      : nextSection === 'Screening'
        ? 'Review screening documents'
        : 'View my opportunities';
  const activeProjects = workspace.projects.filter(
    (project) => project.status === 'Active',
  ).length;

  return (
    <>
      <SectionTitle
        title="Contractor dashboard"
        description="Manage your contractor profile, screening, shortlisted opportunities and assigned work."
      />
      <section
        className={styles.overviewStatusGrid}
        aria-label="Profile and screening status"
      >
        <ScreenCard>
          <div className={styles.overviewCardHeading}>
            <h2>My profile</h2>
            <StatusBadge>{workspace.profile.profileStatus}</StatusBadge>
          </div>
          <p>Keep your business details and experience up to date.</p>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => onNavigate('Profile')}
          >
            Open profile
          </button>
        </ScreenCard>
        <ScreenCard>
          <div className={styles.overviewCardHeading}>
            <h2>Screening</h2>
            <StatusBadge>{workspace.screeningStatus}</StatusBadge>
          </div>
          <p>{workspace.screeningNote}</p>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => onNavigate('Screening')}
          >
            View screening
          </button>
        </ScreenCard>
      </section>
      <ScreenCard>
        <h2>Your next step</h2>
        <p>{nextAction} based on your current profile and screening status.</p>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => onNavigate(nextSection)}
        >
          {nextAction}
        </button>
      </ScreenCard>
      <div className={styles.dashboardLinks}>
        <p>
          Active projects: <strong>{activeProjects}</strong>
        </p>
        <button
          type="button"
          className={styles.textButton}
          onClick={() => onNavigate('Opportunities')}
        >
          My opportunities ({workspace.opportunities.length})
        </button>
        <button
          type="button"
          className={styles.textButton}
          onClick={() => onNavigate('Projects')}
        >
          My projects ({workspace.projects.length})
        </button>
      </div>
    </>
  );
}
