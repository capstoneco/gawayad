import type { ProjectMilestone } from '../../domain/models/contractor';
import { FileMetadataList, History } from './workspace-ui';
import styles from '../screens/inspections-screen.module.scss';

export function InspectionHistory({
  milestone,
}: {
  milestone: ProjectMilestone;
}) {
  return (
    <>
      {milestone.inspections.length ? (
        milestone.inspections.map((report, index) => (
          <article className={styles.report} key={report.date + '-' + index}>
            <h3>
              Inspection · <time dateTime={report.date}>{report.date}</time>
            </h3>
            <ul className={styles.checklist}>
              {report.checklist.map((item) => (
                <li key={item.item}>
                  {item.item}:{' '}
                  <strong data-result={item.result}>{item.result}</strong>
                </li>
              ))}
            </ul>
            {report.deficiency && (
              <p>
                <strong>Deficiency:</strong> {report.deficiency}
              </p>
            )}
            {report.correction && (
              <p>
                <strong>Required correction:</strong> {report.correction}
              </p>
            )}
            <h4>Inspector photos</h4>
            <FileMetadataList files={report.photos} />
          </article>
        ))
      ) : (
        <p className={styles.noReport}>
          No inspection report is available for this milestone.
        </p>
      )}
      <section className={styles.evidenceHistory}>
        <h3>Evidence history</h3>
        <History submissions={milestone} />
      </section>
    </>
  );
}
