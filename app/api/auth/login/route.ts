import { NextRequest, NextResponse } from 'next/server';
import { getContainer } from '@/infrastructure/di/container';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    if (!email || !password) {
      return NextResponse.json({ message: 'กรุณากรอกอีเมลและรหัสผ่าน' }, { status: 400 });
    }
    const { loginUseCase } = getContainer();
    const result = await loginUseCase.execute(email, password);
    return NextResponse.json({ message: 'เข้าสู่ระบบสำเร็จ', user: result.user, token: result.token });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : '';
    if (msg === 'INVALID_CREDENTIALS') return NextResponse.json({ message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' }, { status: 401 });
    if (msg === 'ACCOUNT_DISABLED') return NextResponse.json({ message: 'บัญชีถูกระงับการใช้งาน' }, { status: 403 });
    if (msg === 'ACCOUNT_NOT_APPROVED') return NextResponse.json({ message: 'บัญชียังไม่ได้รับการอนุมัติ' }, { status: 403 });
    return NextResponse.json({ message: 'เกิดข้อผิดพลาดภายในระบบ' }, { status: 500 });
  }
}
