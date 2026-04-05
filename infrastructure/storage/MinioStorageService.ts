import { Client } from 'minio';
import { IStorageService, StorageObject } from '@/domain/interfaces/IStorageService';

function getClient(): Client {
  return new Client({
    endPoint: process.env.MINIO_ENDPOINT || 'localhost',
    port: Number(process.env.MINIO_PORT) || 9000,
    useSSL: (process.env.MINIO_USE_SSL || 'false').toLowerCase() === 'true',
    accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
    secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
  });
}

let _client: Client | null = null;
function client(): Client {
  if (!_client) _client = getClient();
  return _client;
}

const BUCKET = () => process.env.MINIO_BUCKET || 'uploads';

function normalizePrefix(folderPath?: string): string {
  const safePath = folderPath || '/';
  const trimmed = safePath.replace(/^\/+/, '').replace(/\/+$|^$/g, '');
  if (!trimmed) return '';
  return trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
}

function buildObjectName(folderPath: string | undefined, name?: string): string {
  const prefix = normalizePrefix(folderPath);
  return name ? `${prefix}${name}` : prefix;
}

async function ensureBucket(): Promise<void> {
  const bucket = BUCKET();
  const exists = await client().bucketExists(bucket);
  if (!exists) await client().makeBucket(bucket, '');
}

export class MinioStorageService implements IStorageService {
  async listObjects(path: string, recursive = false): Promise<StorageObject[]> {
    await ensureBucket();
    const prefix = normalizePrefix(path);
    const objects: StorageObject[] = [];
    const seenFolders = new Set<string>();

    return new Promise((resolve, reject) => {
      const stream = client().listObjectsV2(BUCKET(), prefix, recursive);
      stream.on('data', (obj) => {
        if (!obj.name && !obj.prefix) return;
        if (obj.prefix) {
          const folderName = obj.prefix.replace(prefix, '').replace(/\/$/, '');
          if (!seenFolders.has(folderName)) {
            seenFolders.add(folderName);
            objects.push({ name: folderName, type: 'folder', size: 0, path: obj.prefix, modifiedDate: '' });
          }
        } else if (obj.name) {
          const name = obj.name.replace(prefix, '');
          if (name && name !== '.folder') {
            objects.push({
              name,
              type: 'file',
              size: obj.size || 0,
              path: prefix,
              modifiedDate: obj.lastModified ? obj.lastModified.toISOString() : '',
            });
          }
        }
      });
      stream.on('error', reject);
      stream.on('end', () => resolve(objects));
    });
  }

  async uploadFile(buffer: Buffer, fileName: string, folderPath: string, mimeType: string): Promise<string> {
    await ensureBucket();
    const objectName = buildObjectName(folderPath, fileName);
    await client().putObject(BUCKET(), objectName, buffer, buffer.length, { 'Content-Type': mimeType });
    return objectName;
  }

  async downloadFile(fileName: string, folderPath: string): Promise<Buffer> {
    await ensureBucket();
    const objectName = buildObjectName(folderPath, fileName);
    const stream = await client().getObject(BUCKET(), objectName);
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      stream.on('data', (chunk: Buffer) => chunks.push(chunk));
      stream.on('end', () => resolve(Buffer.concat(chunks)));
      stream.on('error', reject);
    });
  }

  async deleteFile(fileName: string, folderPath: string): Promise<void> {
    await ensureBucket();
    const objectName = buildObjectName(folderPath, fileName);
    await client().removeObject(BUCKET(), objectName);
  }

  async createFolder(folderPath: string, name: string): Promise<void> {
    await ensureBucket();
    const objectName = buildObjectName(folderPath, name) + '/.folder';
    const empty = Buffer.from('');
    await client().putObject(BUCKET(), objectName, empty, 0, { 'Content-Type': 'application/octet-stream' });
  }

  async deleteFolder(folderPath: string, name: string): Promise<void> {
    await ensureBucket();
    const prefix = buildObjectName(folderPath, name) + '/';
    const toDelete: string[] = [];
    await new Promise<void>((resolve, reject) => {
      const stream = client().listObjectsV2(BUCKET(), prefix, true);
      stream.on('data', (obj) => { if (obj.name) toDelete.push(obj.name); });
      stream.on('error', reject);
      stream.on('end', resolve);
    });
    for (const obj of toDelete) {
      await client().removeObject(BUCKET(), obj);
    }
  }

  async getFileStream(fileName: string, folderPath: string): Promise<NodeJS.ReadableStream> {
    await ensureBucket();
    const objectName = buildObjectName(folderPath, fileName);
    return client().getObject(BUCKET(), objectName);
  }
}
