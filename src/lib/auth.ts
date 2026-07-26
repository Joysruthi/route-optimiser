export type UserRole = 'admin' | 'standard';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarInitials: string;
}

export const MOCK_USERS: AuthUser[] = [
  {
    id: 'user-001',
    name: 'Marcus Delgado',
    email: 'marcus.delgado@routeoptimiser.io',
    role: 'admin',
    avatarInitials: 'MD',
  },
  {
    id: 'user-002',
    name: 'Priya Nair',
    email: 'priya.nair@routeoptimiser.io',
    role: 'standard',
    avatarInitials: 'PN',
  },
];

export const MOCK_CREDENTIALS = [
  {
    role: 'Admin',
    email: 'marcus.delgado@routeoptimiser.io',
    password: 'Fleet@2026',
  },
  {
    role: 'Standard User',
    email: 'priya.nair@routeoptimiser.io',
    password: 'Driver@2026',
  },
];

export function authenticateUser(
  email: string,
  password: string
): AuthUser | null {
  const credMap: Record<string, string> = {
    'marcus.delgado@routeoptimiser.io': 'Fleet@2026',
    'priya.nair@routeoptimiser.io': 'Driver@2026',
  };
  if (credMap[email] === password) {
    return MOCK_USERS.find((u) => u.email === email) ?? null;
  }
  return null;
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('routeoptimiser_user');
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function storeUser(user: AuthUser): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('routeoptimiser_user', JSON.stringify(user));
}

export function clearUser(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('routeoptimiser_user');
}