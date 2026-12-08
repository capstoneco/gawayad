export interface QuotationMilestone {
  id: string;
  title: string;
  description: string;
  evidence: string;
  amount: number;
}

export interface Quotation {
  id: string;
  contractorId: string;
  amount: number;
  schedule: string;
  scope: string;
  inclusions: string[];
  exclusions: string[];
  milestones: QuotationMilestone[];
}

export interface AgreementSetup {
  agreementConfirmed: boolean;
  paymentArrangementConfirmed: boolean;
}

export type AgreementStatus = 'Awaiting setup' | 'Active';

export function getAgreementStatus(setup: AgreementSetup): AgreementStatus {
  return setup.agreementConfirmed && setup.paymentArrangementConfirmed
    ? 'Active'
    : 'Awaiting setup';
}
