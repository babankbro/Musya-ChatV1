import { IDomainRepository } from '@/domain/interfaces/IDomainRepository';
import { IAIService } from '@/domain/interfaces/IAIService';
import { DomainQueryResult } from '@/domain/entities/DomainData';

export class QueryDomainDataUseCase {
  constructor(
    private domainRepo: IDomainRepository,
    private ai: IAIService,
  ) {}

  async execute(tableName: string, message: string, schemaOverride?: string): Promise<DomainQueryResult> {
    const schema = schemaOverride || await this.buildSchema(tableName);
    const sql = await this.ai.generateSQL(schema, message, tableName);
    const rows = await this.domainRepo.executeAIQuery(sql);
    const contextText = rows.slice(0, 20).map(r => JSON.stringify(r)).join('\n');
    const reply = await this.ai.summarize(
      `คุณเป็นผู้เชี่ยวชาญด้านข้อมูลสุขภาพ กรุณาสรุปผลลัพธ์ข้อมูลต่อไปนี้เป็นภาษาไทยอย่างกระชับ:\nคำถาม: ${message}`,
      contextText
    );
    return { sql, reply, rows, total: rows.length };
  }

  private async buildSchema(tableName: string): Promise<string> {
    const cols = await this.domainRepo.getTableSchema(tableName);
    return cols.map(c => `${c.column_name} (${c.data_type})`).join(', ');
  }
}
