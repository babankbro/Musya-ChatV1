import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/app/utils/middleware';
import { getContainer } from '@/infrastructure/di/container';

export const GET = withAuth(async (req, user) => {
  try {
    const { searchParams } = new URL(req.url);
    const filter = searchParams.get('filter') || undefined;
    const search = searchParams.get('search') || undefined;
    const { getSessionsUseCase } = getContainer();
    const sessions = await getSessionsUseCase.execute(user.id, filter, search);
    return NextResponse.json({ sessions: sessions.map(s => ({
      id: s.id, title: s.title, preview: s.preview,
      createdAt: s.createdAt, updatedAt: s.updatedAt,
      messages: s.messages,
    }))});
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
});

export const POST = withAuth(async (req, user) => {
  try {
    const { sessionId, title, messages } = await req.json();
    const { createSessionUseCase } = getContainer();
    const session = await createSessionUseCase.execute(sessionId, user.id, title, messages || []);
    return NextResponse.json({ session });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
});

export const DELETE = withAuth(async (req, user) => {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const userId = searchParams.get('userId');
    const { createSessionUseCase } = getContainer();
    if (id) {
      await createSessionUseCase.deleteSession(id);
      return NextResponse.json({ success: true, deleted: 1 });
    }
    if (userId) {
      const count = await createSessionUseCase.deleteAllSessions(user.id);
      return NextResponse.json({ success: true, deleted: count });
    }
    return NextResponse.json({ message: 'กรุณาระบุ id หรือ userId' }, { status: 400 });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
});
