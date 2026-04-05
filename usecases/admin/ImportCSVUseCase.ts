import { IDomainRepository } from '@/domain/interfaces/IDomainRepository';

export class ImportCSVUseCase {
  constructor(private domainRepo: IDomainRepository) {}

  async execute(
    tableName: string,
    rows: Record<string, unknown>[],
    mode: 'append' | 'replace',
  ) {
    return this.domainRepo.importCSV(tableName, rows, mode);
  }
}
