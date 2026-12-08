import type { User } from '../../../../../../mobile/gawa-yad-mobile/libs/gawa-yad/domain/src/models/user.model';

export type AccountMode = 'login' | 'signup';

export type SignupProfile = Pick<User, 'name' | 'email' | 'phone' | 'city'> &
  Required<Pick<User, 'email' | 'phone' | 'city'>> & {
    role: 'contractor';
  };

export type SignupInput = SignupProfile & { password: string };

export type AccountResult = {
  mode: AccountMode;
  status: string;
};

export type AccountValidationInput = {
  password: string;
  valid: boolean;
  name?: string;
  city?: string;
  phone?: string;
};

export type AccountValidationResult = {
  status: string;
  reportValidity: boolean;
};
