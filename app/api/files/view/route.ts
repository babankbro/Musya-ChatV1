import { NextRequest, NextResponse } from 'next/server';
import { getContainer } from '@/infrastructure/di/container';
import mime from 'mime-types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const path = searchParams.get('path') || '/';
    const name = searchParams.get('name') || '';
    const { storageService } = getContainer();
    const buffer = await storageService.downloadFile(name, path);
    const mimeType = mime.lookup(name) || 'application/octet-stream';
    const encodedName = encodeURIComponent(name);
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `inline; filename*=UTF-8''${encodedName}`,
        'Cache-Control': 'public, max-age=31536000',
      },
    });
  } catch {
    return NextResponse.json({ message: 'ไม่พบไฟล์' }, { status: 404 });
  }
}
