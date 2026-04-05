import { NextRequest, NextResponse } from 'next/server';
import { getContainer } from '@/infrastructure/di/container';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const path = searchParams.get('path') || '/';
    const recursive = searchParams.get('recursive') === 'true';
    const { storageService } = getContainer();
    const files = await storageService.listObjects(path, recursive);
    return NextResponse.json({ files });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    if (!file) return NextResponse.json({ message: 'ไม่พบไฟล์' }, { status: 400 });

    const folderPath = (formData.get('folder') as string) || '/';
    const fileName = file.name;
    const mimeType = file.type || 'application/octet-stream';
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let textContent = '';
    try {
      const ext = fileName.split('.').pop()?.toLowerCase();
      if (ext === 'pdf') {
        const pdfMod = await import('pdf-parse');
        const pdfParse = (pdfMod as unknown as { default: (buf: Buffer) => Promise<{ text: string }> }).default ?? pdfMod;
        const data = await (pdfParse as (buf: Buffer) => Promise<{ text: string }>)(buffer);
        textContent = data.text || '';
      } else if (ext === 'docx') {
        const mammoth = await import('mammoth');
        const result = await mammoth.extractRawText({ buffer });
        textContent = result.value || '';
      }
    } catch { /* text extraction failed — proceed without */ }

    const { uploadFileUseCase } = getContainer();
    const result = await uploadFileUseCase.execute(
      buffer, fileName, folderPath, mimeType, buffer.length, textContent
    );
    return NextResponse.json({ success: true, ...result });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const path = searchParams.get('path') || '/';
    const name = searchParams.get('name') || '';
    const { storageService, fileRepo } = getContainer();
    await storageService.deleteFile(name, path);
    await fileRepo.deleteByName(name, path);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
