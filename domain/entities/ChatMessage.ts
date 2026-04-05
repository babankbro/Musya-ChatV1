export class ChatMessage {
  constructor(
    public readonly id: number,
    public readonly sessionId: string,
    public readonly role: 'user' | 'assistant' | 'system',
    public readonly content: string,
    public readonly createdAt: Date,
    public readonly images?: string[],
    public readonly charts?: unknown[],
    public readonly tables?: unknown[],
    public readonly codeBlocks?: unknown[],
    public readonly planContent?: string,
  ) {}

  static fromRow(row: Record<string, unknown>): ChatMessage {
    return new ChatMessage(
      row.id as number,
      row.session_id as string,
      row.role as 'user' | 'assistant' | 'system',
      (row.content as string) || '',
      new Date(row.created_at as string),
      row.images as string[] | undefined,
      row.charts as unknown[] | undefined,
      row.tables as unknown[] | undefined,
      row.code_blocks as unknown[] | undefined,
      row.plan_content as string | undefined,
    );
  }
}
