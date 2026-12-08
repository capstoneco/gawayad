import {
  AgreementSetup,
  Quotation,
  QUOTATIONS_SEED,
} from '@gawa-yad/gawa-yad/domain';

// Sample-data source; replace with the backend API without changing callers.
export const shortlistRepository = {
  getQuotations(): Quotation[] {
    return QUOTATIONS_SEED;
  },
  getAgreementSetup(): AgreementSetup {
    return { agreementConfirmed: false, paymentArrangementConfirmed: false };
  },
};
