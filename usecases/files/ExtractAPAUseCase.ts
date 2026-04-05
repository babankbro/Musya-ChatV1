import { IStorageService } from '@/domain/interfaces/IStorageService';
import { IFileRepository } from '@/domain/interfaces/IFileRepository';
import { IAIService } from '@/domain/interfaces/IAIService';

export class ExtractAPAUseCase {
  constructor(
    private storage: IStorageService,
    private fileRepo: IFileRepository,
    private ai: IAIService,
  ) {}

  async execute(fileName: string, filePath: string, forceRegenerate = false) {
    if (!forceRegenerate) {
      const existing = await this.fileRepo.findByName(fileName, filePath);
      if (existing) return { success: true, apa: existing.apaJson };
    }

    const buffer = await this.storage.downloadFile(fileName, filePath);
    const textContent = await this.extractText(buffer, fileName);
    const apaJson = await this.ai.extractAPA(textContent, fileName);

    const existing = await this.fileRepo.findByName(fileName, filePath);
    const mimeType = this.guessMimeType(fileName);
    const sizeBytes = buffer.length;

    await this.fileRepo.upsert(fileName, filePath, mimeType, sizeBytes, apaJson as never);
    return { success: true, apa: apaJson };
  }

  private guessMimeType(fileName: string): string {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return 'application/pdf';
    if (ext === 'docx') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    return 'application/octet-stream';
  }

  private async extractText(buffer: Buffer, fileName: string): Promise<string> {
    const ext = fileName.split('.').pop()?.toLowerCase();
    try {
      if (ext === 'pdf') {
        const pdfMod = await import('pdf-parse');
        const pdfParse = (pdfMod as unknown as { default: (buf: Buffer) => Promise<{ text: string }> }).default ?? pdfMod;
        const data = await (pdfParse as (buf: Buffer) => Promise<{ text: string }>)(buffer);
        return data.text || '';
      }
      if (ext === 'docx') {
        const mammoth = await import('mammoth');
        const result = await mammoth.extractRawText({ buffer });
        return result.value || '';
      }
    } catch { /* empty */ }
    return '';
  }
}
