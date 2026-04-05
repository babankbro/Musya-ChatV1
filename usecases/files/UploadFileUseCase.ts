import { IStorageService } from '@/domain/interfaces/IStorageService';
import { IFileRepository } from '@/domain/interfaces/IFileRepository';
import { IAIService } from '@/domain/interfaces/IAIService';

export class UploadFileUseCase {
  constructor(
    private storage: IStorageService,
    private fileRepo: IFileRepository,
    private ai: IAIService,
  ) {}

  async execute(
    buffer: Buffer,
    fileName: string,
    folderPath: string,
    mimeType: string,
    sizeBytes: number,
    textContent: string,
  ) {
    await this.storage.uploadFile(buffer, fileName, folderPath, mimeType);
    const apaJson = await this.ai.extractAPA(textContent, fileName);
    const metadata = await this.fileRepo.upsert(
      fileName, folderPath, mimeType, sizeBytes, apaJson as never,
    );
    return { filePath: folderPath, fileName, apaData: metadata.apaJson };
  }
}
