export type ProjectSpecialty = 'All' | 'Residential' | 'Commercial';

export interface PortfolioProject {
  id: string;
  title: string;
  imageUrl: string;
}

export interface ContractorReview {
  id: string;
  author: string;
  rating: number;
  comment: string;
  avatarUrl?: string;
}

export interface Contractor {
  id: string;
  name: string;
  rating?: string;
  reviews?: number;
  specialty: Exclude<ProjectSpecialty, 'All'>;
  projects?: number;
  onTimeRate?: string;
  verified?: boolean;
  avatarUrl?: string;
  responseRate?: string;
  experienceYears?: number;
  clientSatisfaction?: string;
  portfolio?: PortfolioProject[];
  overview?: string;
  sampleProjects?: string[];
  reviewDetails?: ContractorReview[];
}
