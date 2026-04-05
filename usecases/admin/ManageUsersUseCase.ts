import { IUserRepository } from '@/domain/interfaces/IUserRepository';
import { IAuthService } from '@/domain/interfaces/IAuthService';

export class ManageUsersUseCase {
  constructor(
    private userRepo: IUserRepository,
    private authService: IAuthService,
  ) {}

  async listUsers(page: number, limit: number, filter?: string, search?: string) {
    return this.userRepo.listAll(page, limit, filter, search);
  }

  async createUser(name: string, email: string, password: string, role = 'user', approved = false, disabled = false) {
    const existing = await this.userRepo.findByEmail(email);
    if (existing) throw new Error('EMAIL_EXISTS');
    const hashedPassword = await this.authService.hashPassword(password);
    const user = await this.userRepo.create(name, email, hashedPassword);
    if (approved) await this.userRepo.updateApproval(user.id, true);
    if (disabled) await this.userRepo.updateDisabled(user.id, true);
    return user.toPublic();
  }

  async approveUser(id: number, approved: boolean) {
    await this.userRepo.updateApproval(id, approved);
  }

  async disableUser(id: number, disabled: boolean) {
    await this.userRepo.updateDisabled(id, disabled);
  }
}
