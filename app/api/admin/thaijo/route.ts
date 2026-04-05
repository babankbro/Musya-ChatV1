import { NextRequest, NextResponse } from 'next/server';
import { getContainer } from '@/infrastructure/di/container';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { journalService } = getContainer();
    const result = await journalService.search(body);
    return NextResponse.json(result);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : '';
    if (msg.includes('timeout') || msg.includes('abort')) {
      return NextResponse.json({ message: 'ThaiJO API connection timeout' }, { status: 503 });
    }
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
