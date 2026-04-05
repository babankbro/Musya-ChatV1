export type UserRole = 'admin' | 'user';

export interface UserWithRole {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export const isAdmin = (user: UserWithRole | null): boolean => user?.role === 'admin';
export const isRegularUser = (user: UserWithRole | null): boolean => user?.role === 'user';

export const getCurrentUser = (): UserWithRole | null => {
  if (typeof window === 'undefined') return null;
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  try {
    const user = JSON.parse(userStr);
    return { id: user.id, name: user.name, email: user.email, role: user.role || 'user' };
  } catch { return null; }
};

export const hasAdminAccess = (): boolean => isAdmin(getCurrentUser());
export const isAuthenticated = (): boolean => getCurrentUser() !== null;

export const getRoleLabel = (role: UserRole): string =>
  ({ admin: 'ผู้ดูแลระบบ', user: 'ผู้ใช้งาน' }[role]);

export const getRoleColor = (role: UserRole): string =>
  ({ admin: 'bg-orange-500 text-white', user: 'bg-gray-500 text-white' }[role]);
