import styles from './contractor.module.scss';
import type { ContractorWorkspaceState } from '../../domain/models/contractor';
import {
  money,
  StatusBadge,
  ScreenCard,
  SectionTitle,
} from '../components/workspace-ui';

export function QuotesScreen({
  workspace,
}: {
  workspace: ContractorWorkspaceState;
}) {
  const quoteRows = workspace.quotes.map((quote) => ({
    quote,
    opportunity: workspace.opportunities.find(
      ({ id }) => id === quote.opportunityId,
    ),
  }));
  return (
    <>
      <SectionTitle
        title="My quotations"
        description="Submitted and declined responses are read-only in this MVP."
      />
      {!quoteRows.length ? (
        <ScreenCard>
          <h2>No quotations yet</h2>
          <p>
            Open an assigned opportunity to prepare a quotation or decline it.
          </p>
        </ScreenCard>
      ) : (
        quoteRows.map(({ quote, opportunity }) => (
          <ScreenCard key={quote.opportunityId}>
            <div className={styles.cardHeading}>
              <h2>{opportunity?.title ?? 'Shortlisted opportunity'}</h2>
              <StatusBadge>{quote.status}</StatusBadge>
            </div>
            {quote.status === 'Submitted' ? (
              <dl className={styles.closureList}>
                <dt>Quoted price</dt>
                <dd>{money(quote.price)}</dd>
                <dt>Inclusions</dt>
                <dd>{quote.inclusions}</dd>
                <dt>Exclusions</dt>
                <dd>{quote.exclusions}</dd>
                <dt>Proposed schedule</dt>
                <dd>
                  {quote.startDate} – {quote.endDate}
                </dd>
              </dl>
            ) : (
              <p>Declined by contractor in the demo workspace.</p>
            )}
            <p className={styles.muted}>
              This response is read-only. Revisions are not available in the
              MVP.
            </p>
          </ScreenCard>
        ))
      )}
    </>
  );
}
