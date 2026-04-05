import { NextRequest, NextResponse } from 'next/server';
import { getContainer } from '@/infrastructure/di/container';

type AuthHandler = (req: NextRequest, user: { id: number; role: string }) => Promise<NextResponse>;

export function withAuth(handler: AuthHandler) {
  return async (req: NextRequest): Promise<NextResponse> => {
    try {
      const authHeader = req.headers.get('Authorization');
      if (!authHeader) {
        return NextResponse.json({ message: 'กรุณาเข้าสู่ระบบก่อน' }, { status: 401 });
      }
      const token = authHeader.replace('Bearer ', '');
      const { authService } = getContainer();
      const payload = await authService.verifyToken(token);
      return handler(req, { id: payload.userId, role: payload.role });
    } catch {
      return NextResponse.json({ message: 'Token ไม่ถูกต้องหรือหมดอายุ' }, { status: 401 });
    }
  };
}

export function withAdminAuth(handler: AuthHandler) {
  return withAuth(async (req, user) => {
    if (user.role !== 'admin') {
      return NextResponse.json({ message: 'ไม่มีสิทธิ์เข้าถึง' }, { status: 403 });
    }
    return handler(req, user);
  });
}
