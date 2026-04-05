import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/app/utils/middleware';
import { getContainer } from '@/infrastructure/di/container';

export const POST = withAdminAuth(async (req: NextRequest) => {
  try {
    const { message } = await req.json();
    if (!message) return NextResponse.json({ message: 'กรุณาระบุข้อความ' }, { status: 400 });
    const { queryDomainDataUseCase } = getContainer();
    const result = await queryDomainDataUseCase.execute('diabetes', message);
    return NextResponse.json(result);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : '';
    if (msg.includes('INVALID_SQL')) return NextResponse.json({ message: 'SQL ไม่ถูกต้อง' }, { status: 400 });
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
});
