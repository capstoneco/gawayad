export type UserRole = 'homeowner' | 'contractor' | 'admin';

export interface User {
  name: string;
  role: UserRole;
  email?: string;
  phone?: string;
  city?: string;
}
