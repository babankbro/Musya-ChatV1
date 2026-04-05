import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/app/utils/middleware';
import { getContainer } from '@/infrastructure/di/container';

export const GET = withAdminAuth(async (req) => {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = Math.min(parseInt(searchParams.get('pageSize') || '10'), 100);
    const approval = searchParams.get('approval') || 'all';
    const search = searchParams.get('search') || undefined;
    const { manageUsersUseCase } = getContainer();
    const filter = approval !== 'all' ? approval : undefined;
    const { users, total } = await manageUsersUseCase.listUsers(page, pageSize, filter, search);
    return NextResponse.json({ users, total, page, pageSize });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
});

export const POST = withAdminAuth(async (req) => {
  try {
    const { name, email, password, role, approved, disabled } = await req.json();
    const { manageUsersUseCase } = getContainer();
    const user = await manageUsersUseCase.createUser(name, email, password, role, approved, disabled);
    return NextResponse.json({ user }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : '';
    if (msg === 'EMAIL_EXISTS') return NextResponse.json({ message: 'อีเมลนี้ถูกใช้งานแล้ว' }, { status: 409 });
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
});
