export type UserRoleValue = 'admin' | 'user';

export class UserRole {
  private constructor(public readonly value: UserRoleValue) {}

  static admin(): UserRole { return new UserRole('admin'); }
  static user(): UserRole { return new UserRole('user'); }

  static from(value: string): UserRole {
    if (value === 'admin') return UserRole.admin();
    return UserRole.user();
  }

  get isAdmin(): boolean { return this.value === 'admin'; }

  toString(): string { return this.value; }
}
