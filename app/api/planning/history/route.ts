import { NextRequest, NextResponse } from 'next/server';
import { getPool } from '@/infrastructure/database/pool';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { session_id, user_id, selected_tool, query, files, response, status, duration_ms } = body;
    const pool = getPool();
    const res = await pool.query(
      `INSERT INTO planning_history (session_id, user_id, selected_tool, query, files, response, status, duration_ms)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [session_id || null, user_id || null, selected_tool || null, query || '', files ? JSON.stringify(files) : null, response || '', status || 'completed', duration_ms || null]
    );
    return NextResponse.json({ success: true, id: res.rows[0].id });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
