import { NextRequest, NextResponse } from 'next/server';
import { getContainer } from '@/infrastructure/di/container';

export async function POST(request: NextRequest) {
  try {
    const { path, name } = await request.json();
    const { storageService } = getContainer();
    await storageService.createFolder(path || '/', name);
    return NextResponse.json({ success: true, name });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const path = searchParams.get('path') || '/';
    const name = searchParams.get('name') || '';
    const { storageService } = getContainer();
    await storageService.deleteFolder(path, name);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
