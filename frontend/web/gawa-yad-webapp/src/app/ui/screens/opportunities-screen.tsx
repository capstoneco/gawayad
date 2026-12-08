import { useEffect, useRef, useState } from 'react';
import styles from './contractor.module.scss';
import type { ContractorWorkspaceState } from '../../domain/models/contractor';
import {
  OpportunityDetails,
  type OpportunityDetailsProps,
} from '../components/opportunity-details';
import {
  OpportunityList,
  type OpportunityFilters,
} from '../components/opportunity-list';
import { ScreenCard, SectionTitle } from '../components/workspace-ui';

export function OpportunitiesScreen({
  workspace,
  busy,
  feedback,
  onQuote,
  onDecline,
  onRetry,
}: {
  workspace: ContractorWorkspaceState;
  busy: boolean;
  feedback: string;
  onQuote: OpportunityDetailsProps['onQuote'];
  onDecline: (id: string) => void;
  onRetry: () => void;
}) {
  const [selectedId, setSelectedId] = useState('');
  const [detailIntent, setDetailIntent] = useState<'details' | 'quote'>(
    'details',
  );
  const [filters, setFilters] = useState<OpportunityFilters>({
    search: '',
    location: '',
    projectType: '',
  });
  const searchRef = useRef<HTMLInputElement>(null);
  const previousSelection = useRef(false);
  const opportunity = workspace.opportunities.find(
    ({ id }) => id === selectedId,
  );
  const response = workspace.quotes.find(
    (quote) => quote.opportunityId === selectedId,
  );
  const hasSelection = Boolean(opportunity);

  useEffect(() => {
    if (!hasSelection && previousSelection.current) searchRef.current?.focus();
    previousSelection.current = hasSelection;
  }, [hasSelection]);

  if (opportunity)
    return (
      <OpportunityDetails
        key={opportunity.id}
        opportunity={opportunity}
        response={response}
        intent={detailIntent}
        busy={busy}
        feedback={feedback}
        onBack={() => setSelectedId('')}
        onQuote={onQuote}
        onDecline={onDecline}
      />
    );

  return (
    <>
      <SectionTitle
        title="My opportunities"
        description="Shortlisted work for your contractor profile."
      />
      {workspace.opportunities.length ? (
        <OpportunityList
          opportunities={workspace.opportunities}
          quotes={workspace.quotes}
          filters={filters}
          searchRef={searchRef}
          onFiltersChange={setFilters}
          onSelect={(id, intent) => {
            setDetailIntent(intent);
            setSelectedId(id);
          }}
        />
      ) : (
        <ScreenCard>
          <h2>No available opportunities</h2>
          <p>This shortlist is empty. No public project search is available.</p>
          <button
            className={styles.secondaryButton}
            type="button"
            onClick={onRetry}
          >
            Retry assigned list
          </button>
        </ScreenCard>
      )}
    </>
  );
}
