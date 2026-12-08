import { formatMilestoneDate } from '../../../../../../mobile/gawa-yad-mobile/libs/gawa-yad/domain/src/utils/date.util';
import styles from '../screens/contractor.module.scss';
import type { ContractorProject } from '../../domain/models/contractor';
import { money, ScreenCard, StatusBadge } from './workspace-ui';

export function ProjectDetails({
  project,
  onMilestone,
}: {
  project: ContractorProject;
  onMilestone: (id: string) => void;
}) {
  return (
    <ScreenCard>
      <div className={styles.cardHeading}>
        <div>
          <h2 tabIndex={-1}>{project.title}</h2>
          <p>{project.location}</p>
        </div>
        <StatusBadge>{project.status}</StatusBadge>
      </div>
      <p>
        <a href={project.agreementHref} target="_blank" rel="noreferrer">
          Open signed agreement (demo fixture)
        </a>
      </p>
      <h3>Agreed scope</h3>
      <ul>
        {project.scope.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h3>
        Milestones and payment amounts{' '}
        <span className={styles.mockLabel}>MOCK</span>
      </h3>
      <div className={styles.tableWrap}>
        <table>
          <thead>
            <tr>
              <th>Milestone</th>
              <th>Due</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {project.milestones.map((milestone) => (
              <tr key={milestone.id}>
                <td>{milestone.title}</td>
                <td>{formatMilestoneDate(milestone.dueDate)}</td>
                <td>{money(milestone.amount)}</td>
                <td>
                  <StatusBadge>{milestone.status}</StatusBadge>
                </td>
                <td>
                  <button
                    className={styles.textButton}
                    type="button"
                    onClick={() => onMilestone(milestone.id)}
                  >
                    View details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={styles.muted}>
        Completion requests are disabled unless this assigned project is Active
        and the milestone is eligible.
      </p>
      {project.status !== 'Active' && (
        <>
          <button
            className={styles.secondaryButton}
            type="button"
            disabled
            aria-describedby="project-completion-disabled"
          >
            Request completion (project not active)
          </button>
          <p className={styles.muted} id="project-completion-disabled">
            This project is {project.status}; only Active assigned projects may
            request milestone completion.
          </p>
        </>
      )}
    </ScreenCard>
  );
}
