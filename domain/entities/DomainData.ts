export interface DomainQueryResult {
  sql: string;
  reply: string;
  rows: Record<string, unknown>[];
  total: number;
  chart?: {
    type: string;
    data: unknown;
    options?: unknown;
  };
  tableName?: string;
}
