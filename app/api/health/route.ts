import { NextResponse } from 'next/server';
import { getPool } from '@/infrastructure/database/pool';

export async function GET() {
  try {
    await getPool().query('SELECT 1');
    return NextResponse.json({ status: 'ok', db: 'connected' });
  } catch {
    return NextResponse.json({ status: 'error', db: 'disconnected' }, { status: 503 });
  }
}
