import { User } from '../entities/User';

export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: number): Promise<User | null>;
  create(name: string, email: string, hashedPassword: string): Promise<User>;
  updateLastLogin(id: number): Promise<void>;
  getRole(id: number): Promise<string>;
  listAll(page: number, limit: number, filter?: string, search?: string): Promise<{ users: User[]; total: number }>;
  updateApproval(id: number, approved: boolean): Promise<void>;
  updateDisabled(id: number, disabled: boolean): Promise<void>;
  updateName(id: number, name: string): Promise<User>;
}
