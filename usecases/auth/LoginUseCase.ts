import { IUserRepository } from '@/domain/interfaces/IUserRepository';
import { IAuthService } from '@/domain/interfaces/IAuthService';

export class LoginUseCase {
  constructor(
    private userRepo: IUserRepository,
    private authService: IAuthService,
  ) {}

  async execute(email: string, password: string) {
    const user = await this.userRepo.findByEmail(email);
    if (!user) throw new Error('INVALID_CREDENTIALS');

    if (!user.passwordHash) throw new Error('INVALID_CREDENTIALS');
    const isMatch = await this.authService.comparePassword(password, user.passwordHash);
    if (!isMatch) throw new Error('INVALID_CREDENTIALS');

    if (user.disabled) throw new Error('ACCOUNT_DISABLED');
    if (!user.approved) throw new Error('ACCOUNT_NOT_APPROVED');

    await this.userRepo.updateLastLogin(user.id);

    const token = await this.authService.generateToken({ userId: user.id, role: user.role });
    return { user: user.toPublic(), token };
  }
}
