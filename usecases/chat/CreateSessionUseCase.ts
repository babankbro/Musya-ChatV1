import { IChatRepository } from '@/domain/interfaces/IChatRepository';
import { ChatMessage } from '@/domain/entities/ChatMessage';

export class CreateSessionUseCase {
  constructor(private chatRepo: IChatRepository) {}

  async execute(
    sessionId: string,
    userId: number,
    title: string,
    messages: Omit<ChatMessage, 'id' | 'sessionId' | 'createdAt'>[],
  ) {
    const session = await this.chatRepo.upsertSession(sessionId, userId, title);
    if (messages.length > 0) {
      await this.chatRepo.addMessages(sessionId, messages);
    }
    return session;
  }

  async deleteSession(sessionId: string): Promise<void> {
    return this.chatRepo.deleteSession(sessionId);
  }

  async deleteAllSessions(userId: number): Promise<number> {
    return this.chatRepo.deleteAllSessions(userId);
  }
}
