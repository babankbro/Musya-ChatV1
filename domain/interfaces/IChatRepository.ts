import { ChatSession } from '../entities/ChatSession';
import { ChatMessage } from '../entities/ChatMessage';

export interface IChatRepository {
  getSessions(userId: number, filter?: string, search?: string): Promise<ChatSession[]>;
  getSession(sessionId: string): Promise<ChatSession | null>;
  upsertSession(sessionId: string, userId: number, title: string): Promise<ChatSession>;
  deleteSession(sessionId: string): Promise<void>;
  deleteAllSessions(userId: number): Promise<number>;
  addMessages(sessionId: string, messages: Omit<ChatMessage, 'id' | 'sessionId' | 'createdAt'>[]): Promise<void>;
}
