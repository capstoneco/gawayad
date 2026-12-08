import { formatMilestoneDate } from '../../../../../../mobile/gawa-yad-mobile/libs/gawa-yad/domain/src/utils/date.util';
import styles from '../screens/contractor.module.scss';
import type {
  ContractorProject,
  ProjectStatus,
} from '../../domain/models/contractor';
import { money, StatusBadge } from './workspace-ui';

export type ProjectFilter =
  | 'All projects'
  | ProjectStatus
  | 'Milestone on hold';

const PROJECT_FILTERS: ProjectFilter[] = [
  'All projects',
  'Awaiting setup',
  'Active',
  'Closed',
  'Milestone on hold',
];

export function ProjectList({
  projects,
  filter,
  onFilterChange,
  search,
  onSearchChange,
  onManageProject,
}: {
  projects: ContractorProject[];
  filter: ProjectFilter;
  onFilterChange: (filter: ProjectFilter) => void;
  search: string;
  onSearchChange: (search: string) => void;
  onManageProject: (projectId: string) => void;
}) {
  const visibleProjects = selectProjects(projects, filter, search);

  return (
    <>
      <ProjectToolbar
        filter={filter}
        onFilterChange={onFilterChange}
        search={search}
        onSearchChange={onSearchChange}
      />
      {visibleProjects.length > 0 ? (
        <ProjectCards projects={visibleProjects} onManage={onManageProject} />
      ) : (
        <ProjectEmptyState
          onClear={() => {
            onFilterChange('All projects');
            onSearchChange('');
          }}
        />
      )}
    </>
  );
}

function selectProjects(
  projects: ContractorProject[],
  filter: ProjectFilter,
  search: string,
) {
  const query = search.trim().toLowerCase();
  return projects.filter((project) => {
    const matchesFilter =
      filter === 'All projects'
        ? true
        : filter === 'Milestone on hold'
          ? project.milestones.some(
              ({ status }) => status === 'On hold / dispute',
            )
          : project.status === filter;
    const matchesSearch = `${project.title} ${project.location}`
      .toLowerCase()
      .includes(query);
    return matchesFilter && matchesSearch;
  });
}

function ProjectToolbar({
  filter,
  onFilterChange,
  search,
  onSearchChange,
}: {
  filter: ProjectFilter;
  onFilterChange: (filter: ProjectFilter) => void;
  search: string;
  onSearchChange: (search: string) => void;
}) {
  return (
    <div className={styles.projectToolbar}>
      <div
        className={styles.projectFilters}
        role="group"
        aria-label="Filter projects"
      >
        {PROJECT_FILTERS.map((option) => (
          <button
            key={option}
            type="button"
            className={styles.projectFilter}
            aria-pressed={filter === option}
            onClick={() => onFilterChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
      <label className={styles.projectSearch}>
        <SearchIcon />
        <input
          aria-label="Search assigned projects"
          type="search"
          placeholder="Search project or location"
          value={search}
          onChange={(event) => onSearchChange(event.currentTarget.value)}
        />
      </label>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}

function ProjectEmptyState({ onClear }: { onClear: () => void }) {
  return (
    <section className={styles.projectEmpty} role="status" aria-live="polite">
      <h2>No assigned projects match</h2>
      <p>
        Try another project status or search for a different title or location.
      </p>
      <button
        className={styles.secondaryButton}
        type="button"
        onClick={onClear}
      >
        Clear filters
      </button>
    </section>
  );
}

function ProjectCards({
  projects,
  onManage,
}: {
  projects: ContractorProject[];
  onManage: (projectId: string) => void;
}) {
  return (
    <ul className={styles.projectGrid}>
      {projects.map((project) => (
        <li key={project.id}>
          <ProjectCard
            project={project}
            onManage={() => onManage(project.id)}
          />
        </li>
      ))}
    </ul>
  );
}

function ProjectCard({
  project,
  onManage,
}: {
  project: ContractorProject;
  onManage: () => void;
}) {
  const summary = summarizeProject(project);

  return (
    <article className={styles.projectCard}>
      <ProjectCardHeader project={project} />
      <p className={styles.projectLocation}>
        <LocationIcon />
        {project.location}
      </p>
      {summary.isOnHold && (
        <p className={styles.projectHold}>Milestone on hold / dispute</p>
      )}
      <ProjectSummary project={project} summary={summary} />
      <ProjectCardFooter onManage={onManage} />
    </article>
  );
}

function summarizeProject(project: ContractorProject) {
  const contractValue = project.milestones.reduce(
    (total, milestone) => total + milestone.amount,
    0,
  );
  const paidCount = project.milestones.filter(
    ({ status }) => status === 'Paid',
  ).length;
  const nextMilestone = project.milestones
    .filter(({ status }) => status !== 'Paid')
    .sort((first, second) => first.dueDate.localeCompare(second.dueDate))[0];

  return {
    contractValue,
    paidCount,
    nextMilestone,
    isOnHold: project.milestones.some(
      ({ status }) => status === 'On hold / dispute',
    ),
  };
}

function ProjectCardHeader({ project }: { project: ContractorProject }) {
  return (
    <div className={styles.projectCardHeading}>
      <h2>{project.title}</h2>
      <StatusBadge>{project.status}</StatusBadge>
    </div>
  );
}

function ProjectSummary({
  project,
  summary,
}: {
  project: ContractorProject;
  summary: ReturnType<typeof summarizeProject>;
}) {
  return (
    <>
      <dl className={styles.projectSummary}>
        <div>
          <dt>Contract value</dt>
          <dd>
            {project.milestones.length
              ? money(summary.contractValue)
              : 'Not configured'}
          </dd>
        </div>
        <div>
          <dt>Milestones</dt>
          <dd>{project.milestones.length}</dd>
        </div>
      </dl>
      <div className={styles.projectMetadata}>
        <p>
          Paid milestones{' '}
          <strong>
            {summary.paidCount}/{project.milestones.length}
          </strong>
        </p>
        <p>
          {summary.nextMilestone ? (
            <>
              Next milestone due{' '}
              <strong>
                {formatMilestoneDate(summary.nextMilestone.dueDate)}
              </strong>
            </>
          ) : (
            <strong>
              {project.milestones.length
                ? 'All milestones paid'
                : 'No milestones configured'}
            </strong>
          )}
        </p>
      </div>
    </>
  );
}

function ProjectCardFooter({ onManage }: { onManage: () => void }) {
  return (
    <footer className={styles.projectCardFooter}>
      <span className={styles.projectEvidenceHint}>
        <EvidenceIcon />
        Milestones &amp; evidence
      </span>
      <button
        className={styles.projectManageButton}
        type="button"
        onClick={onManage}
      >
        Manage milestones
        <span aria-hidden="true">›</span>
      </button>
    </footer>
  );
}

function LocationIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      <path d="M19 10.1c0 5.2-7 11-7 11s-7-5.8-7-11a7 7 0 1 1 14 0Z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}

function EvidenceIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path d="M4 8.5h3l1.5-2h7l1.5 2h3v10H4z" />
      <circle cx="12" cy="13.5" r="3" />
    </svg>
  );
}
