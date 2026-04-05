import { NextRequest, NextResponse } from 'next/server';
import { getContainer } from '@/infrastructure/di/container';

export async function GET() {
  try {
    const { domainRepo } = getContainer();
    const tables = await domainRepo.listTables();
    const tableDetails = await Promise.all(
      tables.map(async (name) => {
        const columns = await domainRepo.getTableSchema(name);
        const rows = await domainRepo.executeAIQuery(`SELECT * FROM "${name}" LIMIT 3`).catch(() => []);
        return { name, columns, sampleData: rows };
      })
    );
    return NextResponse.json({ tables: tableDetails });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { message, tableName } = await req.json();
    if (!message) return NextResponse.json({ message: 'กรุณาระบุข้อความ' }, { status: 400 });
    const { queryDomainDataUseCase } = getContainer();
    const result = await queryDomainDataUseCase.execute(tableName || 'bipola', message);
    return NextResponse.json({ ...result, tableName: tableName || 'bipola' });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : '';
    if (msg.includes('INVALID_SQL')) return NextResponse.json({ message: 'SQL ไม่ถูกต้อง' }, { status: 400 });
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
