import type { SignupInput } from '../models/account';

function getText(formData: FormData, name: string): string | null {
  const value = formData.get(name);
  return typeof value === 'string' ? value : null;
}

export function mapSignupInput(formData: FormData): SignupInput | null {
  const name = getText(formData, 'name')?.trim();
  const email = getText(formData, 'email')?.trim();
  const phone = getText(formData, 'phone')?.trim();
  const city = getText(formData, 'city')?.trim();
  const password = getText(formData, 'password');
  if (!name || !email || !phone || !city || !password) return null;

  return {
    name,
    email,
    phone,
    city,
    role: 'contractor',
    password,
  };
}
