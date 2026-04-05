import { NextRequest, NextResponse } from 'next/server';
import { getContainer } from '@/infrastructure/di/container';

export async function POST(req: NextRequest) {
  try {
    const { text, fileMetadata } = await req.json();
    if (!text) return NextResponse.json({ selectedFiles: [] });
    const { aiService } = getContainer();
    const selectedFiles = await aiService.selectRelevantFiles(text, fileMetadata || []);
    return NextResponse.json({ selectedFiles });
  } catch {
    return NextResponse.json({ selectedFiles: [] });
  }
}
