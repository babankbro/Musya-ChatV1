import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/app/utils/middleware';
import { getContainer } from '@/infrastructure/di/container';

export const GET = withAuth(async (_req, user) => {
  try {
    const { userRepo } = getContainer();
    const found = await userRepo.findById(user.id);
    if (!found) return NextResponse.json({ message: 'ไม่พบผู้ใช้' }, { status: 404 });
    return NextResponse.json({ user: found.toPublic() });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
});

export const PUT = withAuth(async (req, user) => {
  try {
    const { name } = await req.json();
    const { userRepo } = getContainer();
    const updated = await userRepo.updateName(user.id, name);
    return NextResponse.json({ user: updated.toPublic() });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
});
