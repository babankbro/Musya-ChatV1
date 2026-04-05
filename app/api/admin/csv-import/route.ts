import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/app/utils/middleware';
import { getContainer } from '@/infrastructure/di/container';

export const POST = withAdminAuth(async (req: NextRequest) => {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const tableName = formData.get('tableName') as string;
    const mode = (formData.get('mode') as 'append' | 'replace') || 'append';

    if (!file || !tableName) {
      return NextResponse.json({ message: 'กรุณาระบุไฟล์และชื่อตาราง' }, { status: 400 });
    }

    const { parse } = await import('csv-parse/sync');
    const text = await file.text();
    const rows = parse(text, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as Record<string, unknown>[];

    const { importCSVUseCase } = getContainer();
    const result = await importCSVUseCase.execute(tableName, rows, mode);
    return NextResponse.json({ success: true, ...result });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาดในการนำเข้าข้อมูล' }, { status: 500 });
  }
});
