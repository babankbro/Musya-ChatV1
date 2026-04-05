import { FileMetadata, APAJson } from '../entities/FileMetadata';

export interface IFileRepository {
  findByName(fileName: string, filePath: string): Promise<FileMetadata | null>;
  listAll(): Promise<FileMetadata[]>;
  upsert(fileName: string, filePath: string, mimeType: string, sizeBytes: number, apaJson: APAJson): Promise<FileMetadata>;
  deleteByName(fileName: string, filePath: string): Promise<void>;
  count(): Promise<number>;
}
