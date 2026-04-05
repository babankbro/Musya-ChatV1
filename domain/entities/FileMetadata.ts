export interface APAJson {
  abstract?: string | null;
  keywords?: { thai: string[]; english: string[] };
  references?: string[];
  projectInfo?: {
    titleThai?: string | null;
    titleEnglish?: string | null;
    proposalCode?: string | null;
    budgetYear?: string | null;
    university?: string | null;
    projectCode?: string | null;
    totalBudget?: string | null;
    otherInfo?: string | null;
  };
  researchers?: Array<{ name: string; role: string; affiliation: string }>;
  documentType?: string;
  additionalInfo?: string | null;
}

export class FileMetadata {
  constructor(
    public readonly id: number,
    public readonly fileName: string,
    public readonly filePath: string,
    public readonly mimeType: string,
    public readonly sizeBytes: number,
    public readonly apaJson: APAJson,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}

  static fromRow(row: Record<string, unknown>): FileMetadata {
    return new FileMetadata(
      row.id as number,
      row.file_name as string,
      row.file_path as string,
      (row.mime_type as string) || '',
      (row.size_bytes as number) || 0,
      (row.apa_json as APAJson) || {},
      new Date(row.created_at as string),
      new Date(row.updated_at as string),
    );
  }
}
