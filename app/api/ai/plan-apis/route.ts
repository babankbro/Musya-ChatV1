import { NextRequest, NextResponse } from 'next/server';
import { getContainer } from '@/infrastructure/di/container';

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();
    if (!text) return NextResponse.json({});
    const { aiService } = getContainer();
    const plan = await aiService.planAPICalls(text);
    return NextResponse.json(plan);
  } catch {
    return NextResponse.json({});
  }
}
