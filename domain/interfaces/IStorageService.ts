export interface StorageObject {
  name: string;
  type: 'file' | 'folder';
  size: number;
  path: string;
  modifiedDate: string;
}

export interface IStorageService {
  listObjects(path: string, recursive?: boolean): Promise<StorageObject[]>;
  uploadFile(buffer: Buffer, fileName: string, folderPath: string, mimeType: string): Promise<string>;
  downloadFile(fileName: string, folderPath: string): Promise<Buffer>;
  deleteFile(fileName: string, folderPath: string): Promise<void>;
  createFolder(folderPath: string, name: string): Promise<void>;
  deleteFolder(folderPath: string, name: string): Promise<void>;
  getFileStream(fileName: string, folderPath: string): Promise<NodeJS.ReadableStream>;
}
