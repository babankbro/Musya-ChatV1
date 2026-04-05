import { IDomainRepository } from '@/domain/interfaces/IDomainRepository';
import { getPool, getReadonlyPool } from './pool';

const ALLOWED_SQL_REGEX = /^\s*SELECT\b/i;
const FORBIDDEN_SQL_REGEX = /\b(DROP|DELETE|UPDATE|INSERT|ALTER|CREATE|TRUNCATE|GRANT|REVOKE|EXEC|EXECUTE)\b/i;

function validateAISQL(sql: string): boolean {
  const trimmed = sql.trim();
  if (!ALLOWED_SQL_REGEX.test(trimmed)) return false;
  if (FORBIDDEN_SQL_REGEX.test(trimmed)) return false;
  return true;
}

export class PgDomainRepository implements IDomainRepository {
  async executeAIQuery(sql: string): Promise<Record<string, unknown>[]> {
    if (!validateAISQL(sql)) {
      throw new Error('INVALID_SQL: Only SELECT statements are permitted');
    }
    const pool = getReadonlyPool();
    const res = await pool.query(sql);
    return res.rows;
  }

  async getTableSchema(tableName: string): Promise<{ column_name: string; data_type: string }[]> {
    const pool = getPool();
    const res = await pool.query(
      `SELECT column_name, data_type
       FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = $1
       ORDER BY ordinal_position`,
      [tableName]
    );
    return res.rows;
  }

  async listTables(): Promise<string[]> {
    const pool = getPool();
    const res = await pool.query(
      `SELECT table_name FROM information_schema.tables
       WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
       ORDER BY table_name`
    );
    return res.rows.map((r: { table_name: string }) => r.table_name);
  }

  async importCSV(
    tableName: string,
    rows: Record<string, unknown>[],
    mode: 'append' | 'replace'
  ): Promise<{ inserted: number; skipped: number; errors: string[] }> {
    const pool = getPool();
    const errors: string[] = [];
    let inserted = 0;
    let skipped = 0;

    if (!rows.length) return { inserted, skipped, errors };

    const safeTable = tableName.replace(/[^a-zA-Z0-9_]/g, '_');
    const columns = Object.keys(rows[0]);
    const safeCols = columns.map(c => `"${c}"`).join(', ');

    if (mode === 'replace') {
      await pool.query(`TRUNCATE TABLE "${safeTable}"`);
    }

    for (const row of rows) {
      try {
        const values = columns.map((_, i) => `$${i + 1}`).join(', ');
        const vals = columns.map(c => row[c]);
        await pool.query(
          `INSERT INTO "${safeTable}" (${safeCols}) VALUES (${values})`,
          vals
        );
        inserted++;
      } catch {
        skipped++;
        errors.push(`Row skipped: ${JSON.stringify(row).slice(0, 80)}`);
      }
    }

    return { inserted, skipped, errors };
  }

  async tableQuery(
    table: string,
    page: number,
    pageSize: number,
    search?: string
  ): Promise<{
    rows: Record<string, unknown>[];
    columns: { column_name: string; data_type: string; is_nullable: string }[];
    total: number;
  }> {
    const pool = getPool();
    const safeTable = table.replace(/[^a-zA-Z0-9_]/g, '_');
    const offset = (page - 1) * pageSize;

    const colRes = await pool.query(
      `SELECT column_name, data_type, is_nullable
       FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = $1
       ORDER BY ordinal_position`,
      [safeTable]
    );

    let countSql = `SELECT COUNT(*) FROM "${safeTable}"`;
    let dataSql = `SELECT * FROM "${safeTable}"`;
    const params: unknown[] = [];

    if (search) {
      const textCols = colRes.rows
        .filter((c: { data_type: string }) => ['character varying', 'text', 'varchar'].includes(c.data_type))
        .map((c: { column_name: string }) => `"${c.column_name}"::text ILIKE $1`);
      if (textCols.length) {
        const whereClause = ` WHERE ${textCols.join(' OR ')}`;
        countSql += whereClause;
        dataSql += whereClause;
        params.push(`%${search}%`);
      }
    }

    const countRes = await pool.query(countSql, params);
    const total = parseInt(countRes.rows[0].count);

    const paginatedParams = [...params, pageSize, offset];
    const dataRes = await pool.query(
      `${dataSql} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      paginatedParams
    );

    return { rows: dataRes.rows, columns: colRes.rows, total };
  }

  async insertRow(table: string, row: Record<string, unknown>): Promise<Record<string, unknown>> {
    const pool = getPool();
    const safeTable = table.replace(/[^a-zA-Z0-9_]/g, '_');
    const columns = Object.keys(row);
    const safeCols = columns.map(c => `"${c}"`).join(', ');
    const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ');
    const res = await pool.query(
      `INSERT INTO "${safeTable}" (${safeCols}) VALUES (${placeholders}) RETURNING *`,
      columns.map(c => row[c])
    );
    return res.rows[0];
  }

  async updateRow(table: string, id: number, updates: Record<string, unknown>): Promise<Record<string, unknown>> {
    const pool = getPool();
    const safeTable = table.replace(/[^a-zA-Z0-9_]/g, '_');
    const columns = Object.keys(updates);
    const setClauses = columns.map((c, i) => `"${c}" = $${i + 1}`).join(', ');
    const res = await pool.query(
      `UPDATE "${safeTable}" SET ${setClauses} WHERE id = $${columns.length + 1} RETURNING *`,
      [...columns.map(c => updates[c]), id]
    );
    return res.rows[0];
  }

  async deleteRow(table: string, ids: number[]): Promise<number> {
    const pool = getPool();
    const safeTable = table.replace(/[^a-zA-Z0-9_]/g, '_');
    const placeholders = ids.map((_, i) => `$${i + 1}`).join(', ');
    const res = await pool.query(
      `DELETE FROM "${safeTable}" WHERE id IN (${placeholders})`,
      ids
    );
    return res.rowCount ?? 0;
  }
}
