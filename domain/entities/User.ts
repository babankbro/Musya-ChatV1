export class User {
  constructor(
    public readonly id: number,
    public readonly name: string,
    public readonly email: string,
    public readonly role: string,
    public readonly approved: boolean,
    public readonly disabled: boolean,
    public readonly passwordHash?: string,
    public readonly createdAt?: Date,
    public readonly lastLogin?: Date,
  ) {}

  get isAdmin(): boolean {
    return this.role === 'admin';
  }

  get isActive(): boolean {
    return this.approved && !this.disabled;
  }

  get activationStatus(): string {
    return this.isActive ? 'Active' : 'Inactive';
  }

  toPublic() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      role: this.role,
      approved: this.approved,
      disabled: this.disabled,
      activationStatus: this.activationStatus,
      createdAt: this.createdAt,
      lastLogin: this.lastLogin,
    };
  }

  static fromRow(row: Record<string, unknown>): User {
    return new User(
      row.id as number,
      row.name as string,
      row.email as string,
      (row.role as string) || 'user',
      !!(row.approved),
      !!(row.disabled),
      row.password as string | undefined,
      row.created_at ? new Date(row.created_at as string) : undefined,
      row.last_login ? new Date(row.last_login as string) : undefined,
    );
  }
}
