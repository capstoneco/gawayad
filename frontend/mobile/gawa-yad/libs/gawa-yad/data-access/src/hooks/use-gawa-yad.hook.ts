import {
  Contractor,
  CONTRACTORS_SEED,
  Milestone,
  PROJECT_SEED,
  ProjectSpecialty,
} from '@gawa-yad/gawa-yad/domain';
import { useMemo, useState } from 'react';
import { projectStateRepository } from '../storage/project-state.repository';

export type GawaYadRoute = 'discover' | 'profile' | 'progress' | 'approve';

export function useGawaYad() {
  const [screen, setScreen] = useState<GawaYadRoute>('discover');
  const [filter, setFilter] = useState<ProjectSpecialty>('All');
  const [search, setSearch] = useState('');
  const [selectedContractor, setSelectedContractor] = useState<Contractor>(
    CONTRACTORS_SEED[0],
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>(() =>
    projectStateRepository.getMilestones(),
  );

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

  const toggleFavorite = (id: string) => {
    setFavoriteIds((ids) =>
      ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id],
    );
  };

  const releaseMilestonePayment = (milestoneId: string) => {
    const updated = projectStateRepository.approveMilestone(milestoneId);
    setMilestones(updated);
  };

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
    milestones,
    releaseMilestonePayment,
  };
}
