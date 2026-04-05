import bcrypt from 'bcrypt';
import { IAuthService } from '@/domain/interfaces/IAuthService';

const SALT_ROUNDS = 10;

export class BcryptAuthService implements IAuthService {
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
  }

  async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  async generateToken(payload: { userId: number; role: string }): Promise<string> {
    const { SignJWT } = await import('jose');
    const secret = new TextEncoder().encode(
      process.env.JWT_SECRET || 'default-secret-change-in-production-min-32-chars'
    );
    return new SignJWT({ userId: payload.userId, role: payload.role })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('7d')
      .setIssuedAt()
      .sign(secret);
  }

  async verifyToken(token: string): Promise<{ userId: number; role: string }> {
    const { jwtVerify } = await import('jose');
    const secret = new TextEncoder().encode(
      process.env.JWT_SECRET || 'default-secret-change-in-production-min-32-chars'
    );
    const { payload } = await jwtVerify(token, secret);
    return { userId: payload.userId as number, role: (payload.role as string) || 'user' };
  }
}
