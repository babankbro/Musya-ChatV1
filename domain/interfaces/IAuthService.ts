export interface IAuthService {
  hashPassword(password: string): Promise<string>;
  comparePassword(password: string, hash: string): Promise<boolean>;
  generateToken(payload: { userId: number; role: string }): Promise<string>;
  verifyToken(token: string): Promise<{ userId: number; role: string }>;
}
