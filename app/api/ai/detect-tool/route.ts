import { NextRequest, NextResponse } from 'next/server';
import { getContainer } from '@/infrastructure/di/container';

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();
    if (!text) return NextResponse.json({ tool: null });
    const { aiService } = getContainer();
    const tool = await aiService.detectTool(text);
    return NextResponse.json({ tool });
  } catch {
    return NextResponse.json({ tool: null });
  }
}
