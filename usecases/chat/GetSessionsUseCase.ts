import { IChatRepository } from '@/domain/interfaces/IChatRepository';
import { ChatSession } from '@/domain/entities/ChatSession';

export class GetSessionsUseCase {
  constructor(private chatRepo: IChatRepository) {}

  async execute(userId: number, filter?: string, search?: string): Promise<ChatSession[]> {
    return this.chatRepo.getSessions(userId, filter, search);
  }
}
