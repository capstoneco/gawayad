import type { AccountMode } from '../models/account';

export const PAGE_TITLES: Record<AccountMode, string> = {
  login: 'Log in',
  signup: 'Contractor registration',
};

export const SUBMIT_LABELS: Record<AccountMode, string> = {
  login: 'Log in',
  signup: 'Create contractor profile',
};

export const EYEBROWS: Record<AccountMode, string> = {
  login: 'Welcome back',
  signup: 'Contractor workspace',
};

export const DEMO_NOTICE =
  'Demo only — no authentication service is connected. Use made-up details; sign-in will not authenticate an account.';
export const SIGNUP_DEMO_NOTICE =
  'Demo only — registration opens an in-memory Draft contractor profile. No password is stored or sent; no real account is created, and profile data resets on reload.';
