import type {
  AccountMode,
  AccountValidationInput,
  AccountValidationResult,
} from '../models/account';

function isValidPhone(phone: string): boolean {
  if (!/^\+?[\d\s().-]+$/.test(phone)) return false;
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function validateAccount(
  { password, valid, name = '', city = '', phone = '' }: AccountValidationInput,
  mode: AccountMode,
): AccountValidationResult {
  if (mode !== 'login' && password && password.length < 8) {
    return {
      status: 'Use at least 8 characters for your password.',
      reportValidity: false,
    };
  }
  if (mode === 'signup' && (!name.trim() || !city.trim())) {
    return {
      status: 'Please check the required fields and try again.',
      reportValidity: false,
    };
  }
  if (!valid) {
    return {
      status: 'Please check the required fields and try again.',
      reportValidity: true,
    };
  }
  if (mode === 'signup' && !isValidPhone(phone)) {
    return {
      status: 'Enter a valid phone number using 7 to 15 digits.',
      reportValidity: false,
    };
  }
  return { status: '', reportValidity: false };
}
