import { DomainQueryResult } from '../entities/DomainData';

export interface IDomainRepository {
  executeAIQuery(sql: string): Promise<Record<string, unknown>[]>;
  getTableSchema(tableName: string): Promise<{ column_name: string; data_type: string }[]>;
  listTables(): Promise<string[]>;
  importCSV(tableName: string, rows: Record<string, unknown>[], mode: 'append' | 'replace'): Promise<{ inserted: number; skipped: number; errors: string[] }>;
  tableQuery(table: string, page: number, pageSize: number, search?: string): Promise<{ rows: Record<string, unknown>[]; columns: { column_name: string; data_type: string; is_nullable: string }[]; total: number }>;
  insertRow(table: string, row: Record<string, unknown>): Promise<Record<string, unknown>>;
  updateRow(table: string, id: number, updates: Record<string, unknown>): Promise<Record<string, unknown>>;
  deleteRow(table: string, ids: number[]): Promise<number>;
}

export type { DomainQueryResult };
