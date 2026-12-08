import { lazy, useEffect, useRef, useState } from 'react';
import { LazyBoundary } from './lazy-boundary';
import type { Opportunity, Quote } from '../../domain/models/contractor';
import styles from '../screens/contractor.module.scss';
import { Feedback, money, StatusBadge } from './workspace-ui';

const QuoteForm = lazy(() =>
  import('./quote-form').then((module) => ({ default: module.QuoteForm })),
);

export type OpportunityDetailsProps = {
  opportunity: Opportunity;
  response?: Quote;
  intent: 'details' | 'quote';
  busy: boolean;
  feedback: string;
  onBack: () => void;
  onQuote: (input: {
    opportunityId: string;
    price: number;
    inclusions: string;
    exclusions: string;
    startDate: string;
    endDate: string;
  }) => void;
  onDecline: (id: string) => void;
};

export function OpportunityDetails({
  opportunity,
  response,
  intent,
  busy,
  feedback,
  onBack,
  onQuote,
  onDecline,
}: OpportunityDetailsProps) {
  const [quoteOpen, setQuoteOpen] = useState(intent === 'quote');
  const heading = useRef<HTMLHeadingElement>(null);
  const readOnly =
    response?.status === 'Submitted' || response?.status === 'Declined';
  useEffect(() => {
    if (!quoteOpen || readOnly) heading.current?.focus();
  }, [opportunity.id, response?.status, quoteOpen, readOnly]);

  return (
    <div className={styles.opportunityDetails}>
      <button
        className={styles.detailsBack}
        type="button"
        onClick={onBack}
        aria-label="Back to opportunities"
      >
        ← Opportunities
      </button>
      <header className={styles.detailHero}>
        <img
          className={styles.detailHeroImage}
          src="/architecture.svg"
          alt=""
          width="960"
          height="480"
          decoding="async"
        />
        <div className={styles.detailHeroTitle}>
          <span className={styles.detailType}>{opportunity.projectType}</span>
          <h1 ref={heading} tabIndex={-1}>
            {opportunity.title}
          </h1>
          <p>{opportunity.location}</p>
        </div>
        <div className={styles.detailBudget}>
          <span>Budget guidance</span>
          <strong>{opportunity.budgetGuidance}</strong>
        </div>
      </header>
      <ul className={styles.detailFacts} aria-label="Key facts">
        <li>
          <span>Budget range</span>
          <strong>{opportunity.budgetGuidance}</strong>
        </li>
        <li>
          <span>Project type</span>
          <strong>{opportunity.projectType}</strong>
        </li>
        <li>
          <span>Location</span>
          <strong>{opportunity.location}</strong>
        </li>
        <li>
          <span>Schedule</span>
          <strong>{opportunity.schedule}</strong>
        </li>
      </ul>
      <div className={styles.detailColumns}>
        <section
          className={styles.detailPanel}
          aria-labelledby="opportunity-proposal"
        >
          <h2 id="opportunity-proposal">Proposal</h2>
          <div className={styles.detailPanelBody}>
            <StatusBadge>{response?.status ?? 'Shortlisted'}</StatusBadge>
            {readOnly ? (
              <>
                {response.status === 'Submitted' ? (
                  <dl className={styles.detailsResponse}>
                    <div>
                      <dt>Quoted price</dt>
                      <dd>{money(response.price)}</dd>
                    </div>
                    <div>
                      <dt>Inclusions</dt>
                      <dd>{response.inclusions}</dd>
                    </div>
                    <div>
                      <dt>Exclusions</dt>
                      <dd>{response.exclusions}</dd>
                    </div>
                    <div>
                      <dt>Proposed schedule</dt>
                      <dd>
                        {response.startDate} – {response.endDate}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p>You declined this opportunity.</p>
                )}
                <p className={styles.muted}>
                  This response is read-only. Revisions are not available in the
                  MVP.
                </p>
              </>
            ) : quoteOpen ? (
              <>
                <button
                  className={styles.textButton}
                  type="button"
                  onClick={() => setQuoteOpen(false)}
                >
                  ← Back to overview
                </button>
                <LazyBoundary>
                  <QuoteForm
                    key={opportunity.id}
                    opportunityId={opportunity.id}
                    busy={busy}
                    onSubmit={onQuote}
                    onDecline={onDecline}
                  />
                </LazyBoundary>
              </>
            ) : (
              <div className={styles.proposalReady}>
                <div>
                  <h3>Ready to quote</h3>
                  <p>Review the scope and send your proposal.</p>
                </div>
                <button
                  className={styles.primaryButton}
                  type="button"
                  onClick={() => setQuoteOpen(true)}
                >
                  Prepare quote
                </button>
              </div>
            )}
            {feedback && (
              <Feedback error={feedback.startsWith('Error:')}>
                {feedback.replace(/^Error: /, '')}
              </Feedback>
            )}
          </div>
        </section>
        <section
          className={styles.detailPanel}
          aria-labelledby="opportunity-scope"
        >
          <h2 id="opportunity-scope">Scope</h2>
          <div className={styles.detailPanelBody}>
            <ul className={styles.detailScope}>
              {opportunity.scope.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>
      <section
        className={styles.detailPanel}
        aria-labelledby="opportunity-documents"
      >
        <h2 id="opportunity-documents">Documents</h2>
        <div className={styles.detailPanelBody}>
          <a
            className={styles.detailAttachment}
            href={opportunity.attachment.href}
            target="_blank"
            rel="noreferrer"
          >
            {opportunity.attachment.label}
            <span aria-hidden="true"> ↗</span>
          </a>
        </div>
      </section>
    </div>
  );
}
