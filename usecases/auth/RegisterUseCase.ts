import { IUserRepository } from '@/domain/interfaces/IUserRepository';
import { IAuthService } from '@/domain/interfaces/IAuthService';

export class RegisterUseCase {
  constructor(
    private userRepo: IUserRepository,
    private authService: IAuthService,
  ) {}

  async execute(name: string, email: string, password: string) {
    if (!name || !email || !password) throw new Error('MISSING_FIELDS');
    if (password.length < 6) throw new Error('PASSWORD_TOO_SHORT');

    const existing = await this.userRepo.findByEmail(email);
    if (existing) throw new Error('EMAIL_EXISTS');

    const hashedPassword = await this.authService.hashPassword(password);
    const user = await this.userRepo.create(name, email, hashedPassword);
    const token = await this.authService.generateToken({ userId: user.id, role: user.role });
    return { user: user.toPublic(), token };
  }
}
