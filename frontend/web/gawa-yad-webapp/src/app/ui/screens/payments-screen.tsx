import { useEffect, useRef, useState } from 'react';
import type {
  ContractorWorkspaceState,
  MilestoneStatus,
} from '../../domain/models/contractor';
import { money, StatusBadge } from '../components/workspace-ui';
import styles from './payments-screen.module.scss';

const FILTERS = ['All', 'Open', 'Paid', 'On hold'] as const;
type PaymentFilter = (typeof FILTERS)[number];

function paymentGroup(status: MilestoneStatus): Exclude<PaymentFilter, 'All'> {
  if (status === 'Paid') return 'Paid';
  if (status === 'On hold / dispute') return 'On hold';
  return 'Open';
}

const EMPTY_LABELS: Record<PaymentFilter, string> = {
  All: 'No payment records',
  Open: 'No open milestones',
  Paid: 'No paid milestones',
  'On hold': 'No milestones on hold',
};

export function PaymentsScreen({
  workspace,
}: {
  workspace: ContractorWorkspaceState;
}) {
  const [filter, setFilter] = useState<PaymentFilter>('All');
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const counts: Record<PaymentFilter, number> = {
    All: 0,
    Open: 0,
    Paid: 0,
    'On hold': 0,
  };
  for (const project of workspace.projects) {
    for (const milestone of project.milestones) {
      counts.All++;
      counts[paymentGroup(milestone.status)]++;
    }
  }
  const groups = workspace.projects
    .map((project) => ({
      project,
      milestones: project.milestones.filter(
        (milestone) =>
          filter === 'All' || paymentGroup(milestone.status) === filter,
      ),
    }))
    .filter(({ milestones }) => milestones.length);
  const visibleCount = counts[filter];

  return (
    <div className={styles.payments}>
      <header className={styles.heading}>
        <h1 ref={heading} tabIndex={-1}>
          Payments
        </h1>
        <p>Milestone tracking</p>
      </header>
      {counts.All > 0 && (
        <div
          className={styles.filters}
          role="group"
          aria-label="Payment status"
        >
          {FILTERS.map((label) => (
            <button
              key={label}
              type="button"
              aria-pressed={filter === label}
              onClick={() => setFilter(label)}
            >
              {label} <span>{counts[label]}</span>
            </button>
          ))}
        </div>
      )}
      <section
        className={styles.card}
        aria-labelledby="payment-records-heading"
      >
        <header className={styles.cardHeading}>
          <div>
            <h2 id="payment-records-heading">Milestone payments</h2>
            <p>Read-only mock records. No payments are processed.</p>
          </div>
          <p
            className={styles.recordCount}
            aria-live="polite"
            aria-atomic="true"
          >
            {visibleCount} {visibleCount === 1 ? 'milestone' : 'milestones'}
          </p>
        </header>
        {groups.length ? (
          <table className={styles.ledger} role="table">
            <caption className={styles.srOnly}>Milestone payments</caption>
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">
                  Milestone
                </th>
                <th scope="col" role="columnheader">
                  Milestone amount
                </th>
                <th scope="col" role="columnheader">
                  Status
                </th>
                <th scope="col" role="columnheader">
                  Confirmed amount
                </th>
                <th scope="col" role="columnheader">
                  Paid date
                </th>
              </tr>
            </thead>
            {groups.map(({ project, milestones }) => (
              <tbody key={project.id} role="rowgroup">
                <tr className={styles.projectRow} role="row">
                  <th scope="rowgroup" colSpan={5} role="rowheader">
                    {project.title}
                  </th>
                </tr>
                {milestones.map((milestone) => (
                  <tr
                    key={milestone.id}
                    className={styles.milestoneRow}
                    role="row"
                  >
                    <td role="cell">
                      <span className={styles.cellLabel} aria-hidden="true">
                        Milestone
                      </span>
                      <strong>{milestone.title}</strong>
                    </td>
                    <td role="cell">
                      <span className={styles.cellLabel} aria-hidden="true">
                        Milestone amount
                      </span>
                      {money(milestone.amount)}
                    </td>
                    <td role="cell">
                      <span className={styles.cellLabel} aria-hidden="true">
                        Status
                      </span>
                      <StatusBadge>{milestone.status}</StatusBadge>
                    </td>
                    <td role="cell">
                      <span className={styles.cellLabel} aria-hidden="true">
                        Confirmed amount
                      </span>
                      {milestone.status === 'Paid'
                        ? milestone.confirmedAmount !== undefined
                          ? money(milestone.confirmedAmount)
                          : 'Amount not supplied'
                        : '—'}
                    </td>
                    <td role="cell">
                      <span className={styles.cellLabel} aria-hidden="true">
                        Paid date
                      </span>
                      {milestone.status === 'Paid' ? (
                        milestone.paidDate ? (
                          <time dateTime={milestone.paidDate}>
                            {milestone.paidDate}
                          </time>
                        ) : (
                          'Date not supplied'
                        )
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        ) : (
          <div className={styles.empty} role="status">
            <h3>{counts.All ? EMPTY_LABELS[filter] : EMPTY_LABELS.All}</h3>
            <p>
              {counts.All
                ? 'Choose another status to see more milestones.'
                : 'Assigned milestones will appear here.'}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
