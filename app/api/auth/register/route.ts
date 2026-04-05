import { NextRequest, NextResponse } from 'next/server';
import { getContainer } from '@/infrastructure/di/container';

export async function POST(request: NextRequest) {
  try {
    const { name, email, password } = await request.json();
    const { registerUseCase } = getContainer();
    const result = await registerUseCase.execute(name, email, password);
    return NextResponse.json({ message: 'ลงทะเบียนสำเร็จ', user: result.user, token: result.token }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : '';
    if (msg === 'MISSING_FIELDS') return NextResponse.json({ message: 'กรุณากรอกข้อมูลให้ครบ' }, { status: 400 });
    if (msg === 'PASSWORD_TOO_SHORT') return NextResponse.json({ message: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' }, { status: 400 });
    if (msg === 'EMAIL_EXISTS') return NextResponse.json({ message: 'อีเมลนี้ถูกใช้งานแล้ว' }, { status: 409 });
    return NextResponse.json({ message: 'เกิดข้อผิดพลาดภายในระบบ' }, { status: 500 });
  }
}
