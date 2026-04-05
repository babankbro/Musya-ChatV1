import { IFileRepository } from '@/domain/interfaces/IFileRepository';
import { FileMetadata, APAJson } from '@/domain/entities/FileMetadata';
import { getPool } from './pool';

export class PgFileRepository implements IFileRepository {
  async findByName(fileName: string, filePath: string): Promise<FileMetadata | null> {
    const pool = getPool();
    const res = await pool.query(
      'SELECT * FROM file_apa_metadata WHERE file_name = $1 AND file_path = $2',
      [fileName, filePath]
    );
    return res.rows[0] ? FileMetadata.fromRow(res.rows[0]) : null;
  }

  async listAll(): Promise<FileMetadata[]> {
    const pool = getPool();
    const res = await pool.query(
      'SELECT * FROM file_apa_metadata ORDER BY created_at DESC'
    );
    return res.rows.map(FileMetadata.fromRow);
  }

  async upsert(
    fileName: string,
    filePath: string,
    mimeType: string,
    sizeBytes: number,
    apaJson: APAJson
  ): Promise<FileMetadata> {
    const pool = getPool();
    const res = await pool.query(
      `INSERT INTO file_apa_metadata (file_name, file_path, mime_type, size_bytes, apa_json)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (file_name, file_path)
       DO UPDATE SET mime_type = EXCLUDED.mime_type, size_bytes = EXCLUDED.size_bytes,
                     apa_json = EXCLUDED.apa_json, updated_at = NOW()
       RETURNING *`,
      [fileName, filePath, mimeType, sizeBytes, JSON.stringify(apaJson)]
    );
    return FileMetadata.fromRow(res.rows[0]);
  }

  async deleteByName(fileName: string, filePath: string): Promise<void> {
    const pool = getPool();
    await pool.query(
      'DELETE FROM file_apa_metadata WHERE file_name = $1 AND file_path = $2',
      [fileName, filePath]
    );
  }

  async count(): Promise<number> {
    const pool = getPool();
    const res = await pool.query('SELECT COUNT(*) FROM file_apa_metadata');
    return parseInt(res.rows[0].count);
  }
}
