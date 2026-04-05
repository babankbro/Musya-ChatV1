import { NextRequest, NextResponse } from 'next/server';
import { getContainer } from '@/infrastructure/di/container';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const name = searchParams.get('name') || undefined;
    const path = searchParams.get('path') || undefined;
    const { fileRepo } = getContainer();
    if (name && path) {
      const meta = await fileRepo.findByName(name, path);
      if (!meta) return NextResponse.json({ success: false, message: 'ไม่พบข้อมูล' }, { status: 404 });
      return NextResponse.json({ success: true, count: 1, references: [{ apa: meta.apaJson, meta: { file_name: meta.fileName, file_path: meta.filePath, mime_type: meta.mimeType, size_bytes: meta.sizeBytes, created_at: meta.createdAt } }] });
    }
    const all = await fileRepo.listAll();
    return NextResponse.json({ success: true, count: all.length, references: all.map(m => ({ apa: m.apaJson, meta: { file_name: m.fileName, file_path: m.filePath, mime_type: m.mimeType, size_bytes: m.sizeBytes, created_at: m.createdAt } })) });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { fileName, filePath, forceRegenerate } = await request.json();
    if (!fileName || !filePath) return NextResponse.json({ message: 'กรุณาระบุ fileName และ filePath' }, { status: 400 });
    const { extractAPAUseCase } = getContainer();
    const result = await extractAPAUseCase.execute(fileName, filePath, !!forceRegenerate);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
