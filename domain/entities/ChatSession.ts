import { ChatMessage } from './ChatMessage';

export class ChatSession {
  constructor(
    public readonly id: string,
    public readonly userId: number,
    public readonly title: string,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
    public readonly messages: ChatMessage[] = [],
  ) {}

  get preview(): string {
    const lastMsg = this.messages[this.messages.length - 1];
    return lastMsg ? lastMsg.content.slice(0, 100) : '';
  }

  static fromRow(row: Record<string, unknown>, messages: ChatMessage[] = []): ChatSession {
    return new ChatSession(
      row.id as string,
      row.user_id as number,
      (row.title as string) || 'แชทใหม่',
      new Date(row.created_at as string),
      new Date(row.updated_at as string),
      messages,
    );
  }
}
