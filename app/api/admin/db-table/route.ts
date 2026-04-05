import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/app/utils/middleware';
import { getContainer } from '@/infrastructure/di/container';

export const GET = withAdminAuth(async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const table = searchParams.get('table') || undefined;
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '20');
    const search = searchParams.get('search') || undefined;
    const { domainRepo } = getContainer();
    if (!table) {
      const tables = await domainRepo.listTables();
      return NextResponse.json({ tables });
    }
    const result = await domainRepo.tableQuery(table, page, pageSize, search);
    return NextResponse.json({ ...result, page, pageSize });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
});

export const POST = withAdminAuth(async (req: NextRequest) => {
  try {
    const { table, row } = await req.json();
    const { domainRepo } = getContainer();
    const inserted = await domainRepo.insertRow(table, row);
    return NextResponse.json({ success: true, row: inserted }, { status: 201 });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
});

export const PUT = withAdminAuth(async (req: NextRequest) => {
  try {
    const { table, id, updates } = await req.json();
    const { domainRepo } = getContainer();
    const updated = await domainRepo.updateRow(table, id, updates);
    return NextResponse.json({ success: true, row: updated });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
});

export const DELETE = withAdminAuth(async (req: NextRequest) => {
  try {
    const { table, id, ids } = await req.json();
    const { domainRepo } = getContainer();
    const toDelete: number[] = ids || (id ? [id] : []);
    const deleted = await domainRepo.deleteRow(table, toDelete);
    return NextResponse.json({ success: true, deleted });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
});
