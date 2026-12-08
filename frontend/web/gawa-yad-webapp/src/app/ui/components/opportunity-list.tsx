import type { RefObject } from 'react';
import styles from '../screens/contractor.module.scss';
import type { Opportunity, Quote } from '../../domain/models/contractor';
import { ScreenCard, StatusBadge } from './workspace-ui';

export type OpportunityFilters = {
  search: string;
  location: string;
  projectType: string;
};

export function OpportunityList({
  opportunities,
  quotes,
  filters,
  searchRef,
  onFiltersChange,
  onSelect,
}: {
  opportunities: Opportunity[];
  quotes: Quote[];
  filters: OpportunityFilters;
  searchRef: RefObject<HTMLInputElement | null>;
  onFiltersChange: (filters: OpportunityFilters) => void;
  onSelect: (id: string, intent: 'details' | 'quote') => void;
}) {
  const locations = [...new Set(opportunities.map((entry) => entry.location))];
  const projectTypes = [
    ...new Set(opportunities.map((entry) => entry.projectType)),
  ];
  const responsesByOpportunity = new Map(
    quotes.map((quote) => [quote.opportunityId, quote]),
  );
  const normalizedSearch = filters.search.trim().toLocaleLowerCase();
  const matchingOpportunities = opportunities.filter((entry) => {
    const matchesSearch =
      !normalizedSearch ||
      [entry.title, entry.location, entry.projectType, ...entry.scope].some(
        (value) => value.toLocaleLowerCase().includes(normalizedSearch),
      );
    return (
      matchesSearch &&
      (!filters.location || entry.location === filters.location) &&
      (!filters.projectType || entry.projectType === filters.projectType)
    );
  });
  const hasFilters = Boolean(
    filters.search || filters.location || filters.projectType,
  );

  return (
    <>
      <div className={styles.opportunityToolbar}>
        <label className={styles.opportunityFilter}>
          <span>Location</span>
          <select
            aria-label="Location"
            value={filters.location}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                location: event.currentTarget.value,
              })
            }
          >
            <option value="">All locations</option>
            {locations.map((entry) => (
              <option value={entry} key={entry}>
                {entry}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.opportunityFilter}>
          <span>Project type</span>
          <select
            aria-label="Project type"
            value={filters.projectType}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                projectType: event.currentTarget.value,
              })
            }
          >
            <option value="">All project types</option>
            {projectTypes.map((entry) => (
              <option value={entry} key={entry}>
                {entry}
              </option>
            ))}
          </select>
        </label>
        <button
          className={styles.clearOpportunityFilters}
          type="button"
          disabled={!hasFilters}
          onClick={() =>
            onFiltersChange({ search: '', location: '', projectType: '' })
          }
        >
          Clear filters
        </button>
        <label className={styles.opportunitySearch}>
          <span className={styles.visuallyHidden}>Search opportunities</span>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            ref={searchRef}
            type="search"
            aria-label="Search opportunities"
            placeholder="Search title, location or scope"
            value={filters.search}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                search: event.currentTarget.value,
              })
            }
          />
        </label>
      </div>
      <p className={styles.opportunityCount} role="status" aria-live="polite">
        Showing {matchingOpportunities.length} of {opportunities.length}{' '}
        opportunities
      </p>
      {matchingOpportunities.length ? (
        <ul className={styles.opportunityGrid}>
          {matchingOpportunities.map((entry) => {
            const response = responsesByOpportunity.get(entry.id);
            return (
              <li key={entry.id}>
                <article className={styles.opportunityCard}>
                  <div className={styles.opportunityArtwork}>
                    <img
                      src="/architecture.svg"
                      alt=""
                      width="960"
                      height="480"
                      loading="lazy"
                      decoding="async"
                    />
                    <span className={styles.opportunityType}>
                      {entry.projectType}
                    </span>
                  </div>
                  <div className={styles.opportunityCardBody}>
                    <div className={styles.opportunityCardHeading}>
                      <h2>{entry.title}</h2>
                      {response && <StatusBadge>{response.status}</StatusBadge>}
                    </div>
                    <dl className={styles.opportunityFacts}>
                      <div>
                        <dt>Location</dt>
                        <dd>{entry.location}</dd>
                      </div>
                      <div>
                        <dt>Schedule</dt>
                        <dd>{entry.schedule}</dd>
                      </div>
                      <div>
                        <dt>Budget guidance</dt>
                        <dd>{entry.budgetGuidance}</dd>
                      </div>
                    </dl>
                  </div>
                  <footer className={styles.opportunityCardFooter}>
                    <button
                      className={styles.opportunityDetailsButton}
                      type="button"
                      onClick={() => onSelect(entry.id, 'details')}
                    >
                      Details
                    </button>
                    <button
                      className={styles.opportunityQuoteButton}
                      type="button"
                      onClick={() => onSelect(entry.id, 'quote')}
                    >
                      {response ? 'View response' : 'Quote'}
                    </button>
                  </footer>
                </article>
              </li>
            );
          })}
        </ul>
      ) : (
        <ScreenCard>
          <h2>No matching opportunities</h2>
          <p>Try a different search or clear the filters.</p>
        </ScreenCard>
      )}
    </>
  );
}
