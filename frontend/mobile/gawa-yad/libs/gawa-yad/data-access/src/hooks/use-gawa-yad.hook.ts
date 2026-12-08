import {
  Contractor,
  CONTRACTORS_SEED,
  PROJECT_SEED,
  ProjectSpecialty,
  WorkflowResult,
} from '@gawa-yad/gawa-yad/domain';
import { useMemo, useState } from 'react';
import { projectStateRepository } from '../storage/project-state.repository';
import { shortlistRepository } from '../storage/shortlist.repository';

export type GawaYadRoute =
  | 'discover'
  | 'profile'
  | 'compare'
  | 'quotation'
  | 'agreement'
  | 'progress'
  | 'milestone'
  | 'inspection'
  | 'concern'
  | 'approve';

export function useGawaYad() {
  const [screen, setScreen] = useState<GawaYadRoute>('discover');
  const [filter, setFilter] = useState<ProjectSpecialty>('All');
  const [search, setSearch] = useState('');
  const [selectedContractor, setSelectedContractor] = useState<Contractor>(
    CONTRACTORS_SEED[0],
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [quotations] = useState(() => shortlistRepository.getQuotations());
  const [quotationId, setQuotationId] = useState<string | null>(null);
  const [selectedQuotationId, setSelectedQuotationId] = useState<string | null>(
    null,
  );
  const [projectState, setProjectState] = useState(() =>
    projectStateRepository.getState(),
  );
  const [milestoneId, setMilestoneId] = useState<string | null>(null);

  const filteredContractors = useMemo(
    () =>
      CONTRACTORS_SEED.filter(
        (c) =>
          (filter === 'All' || c.specialty === filter) &&
          c.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [filter, search],
  );

  const selectContractor = (contractor: Contractor) => {
    setSelectedContractor(contractor);
    setScreen('profile');
  };

  const openQuotation = (id: string) => {
    setQuotationId(id);
    setScreen('quotation');
  };

  const confirmSelection = (id: string) => setSelectedQuotationId(id);

  const toggleFavorite = (id: string) => {
    setFavoriteIds((ids) =>
      ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id],
    );
  };

  const openMilestone = (
    id: string,
    route: 'milestone' | 'inspection' | 'concern' = 'milestone',
  ) => {
    setMilestoneId(id);
    setScreen(route);
  };

  const applyResult = (result: WorkflowResult) => {
    if (result.ok) setProjectState(result.state);
    return result.ok ? null : result.error;
  };

  // Both return an error message, or null on success.
  const approveMilestone = (id: string) =>
    applyResult(projectStateRepository.approveMilestone(id));

  const raiseConcern = (id: string, description: string) =>
    applyResult(projectStateRepository.raiseConcern(id, description));

  return {
    screen,
    setScreen,
    filter,
    setFilter,
    search,
    setSearch,
    filteredContractors,
    contractors: CONTRACTORS_SEED,
    selectedContractor,
    selectContractor,
    favoriteIds,
    toggleFavorite,
    project: PROJECT_SEED,
    projectState,
    milestoneId,
    openMilestone,
    approveMilestone,
    raiseConcern,
    quotations,
    quotationId,
    openQuotation,
    selectedQuotationId,
    confirmSelection,
    agreementSetup: shortlistRepository.getAgreementSetup(),
  };
}
