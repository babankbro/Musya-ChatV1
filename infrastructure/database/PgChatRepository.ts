import { IChatRepository } from '@/domain/interfaces/IChatRepository';
import { ChatSession } from '@/domain/entities/ChatSession';
import { ChatMessage } from '@/domain/entities/ChatMessage';
import { getPool } from './pool';

export class PgChatRepository implements IChatRepository {
  async getSessions(userId: number, filter?: string, search?: string): Promise<ChatSession[]> {
    const pool = getPool();
    const conditions = [`cs.user_id = $1`];
    const params: unknown[] = [userId];
    let paramIdx = 2;

    if (filter === 'today') {
      conditions.push(`cs.updated_at >= CURRENT_DATE`);
    } else if (filter === 'week') {
      conditions.push(`cs.updated_at >= NOW() - INTERVAL '7 days'`);
    } else if (filter === 'month') {
      conditions.push(`cs.updated_at >= NOW() - INTERVAL '30 days'`);
    }

    if (search) {
      conditions.push(`(cs.title ILIKE $${paramIdx} OR EXISTS (SELECT 1 FROM chat_messages cm WHERE cm.session_id = cs.id AND cm.content ILIKE $${paramIdx}))`);
      params.push(`%${search}%`);
      paramIdx++;
    }

    const where = conditions.join(' AND ');
    const sessionsRes = await pool.query(
      `SELECT cs.id, cs.user_id, cs.title, cs.created_at, cs.updated_at
       FROM chat_sessions cs WHERE ${where} ORDER BY cs.updated_at DESC`,
      params
    );

    const sessions: ChatSession[] = [];
    for (const row of sessionsRes.rows) {
      const msgsRes = await pool.query(
        `SELECT id, session_id, role, content, images, charts, tables, code_blocks, plan_content, created_at
         FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC`,
        [row.id]
      );
      const messages = msgsRes.rows.map(ChatMessage.fromRow);
      sessions.push(ChatSession.fromRow(row, messages));
    }
    return sessions;
  }

  async getSession(sessionId: string): Promise<ChatSession | null> {
    const pool = getPool();
    const res = await pool.query(
      `SELECT id, user_id, title, created_at, updated_at FROM chat_sessions WHERE id = $1`,
      [sessionId]
    );
    if (!res.rows[0]) return null;
    const msgsRes = await pool.query(
      `SELECT id, session_id, role, content, images, charts, tables, code_blocks, plan_content, created_at
       FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC`,
      [sessionId]
    );
    return ChatSession.fromRow(res.rows[0], msgsRes.rows.map(ChatMessage.fromRow));
  }

  async upsertSession(sessionId: string, userId: number, title: string): Promise<ChatSession> {
    const pool = getPool();
    const res = await pool.query(
      `INSERT INTO chat_sessions (id, user_id, title)
       VALUES ($1, $2, $3)
       ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, updated_at = NOW()
       RETURNING id, user_id, title, created_at, updated_at`,
      [sessionId, userId, title]
    );
    return ChatSession.fromRow(res.rows[0]);
  }

  async deleteSession(sessionId: string): Promise<void> {
    const pool = getPool();
    await pool.query('DELETE FROM chat_sessions WHERE id = $1', [sessionId]);
  }

  async deleteAllSessions(userId: number): Promise<number> {
    const pool = getPool();
    const res = await pool.query('DELETE FROM chat_sessions WHERE user_id = $1', [userId]);
    return res.rowCount ?? 0;
  }

  async addMessages(
    sessionId: string,
    messages: Omit<ChatMessage, 'id' | 'sessionId' | 'createdAt'>[]
  ): Promise<void> {
    const pool = getPool();
    for (const msg of messages) {
      await pool.query(
        `INSERT INTO chat_messages (session_id, role, content, images, charts, tables, code_blocks, plan_content)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          sessionId,
          msg.role,
          msg.content,
          msg.images ? JSON.stringify(msg.images) : null,
          msg.charts ? JSON.stringify(msg.charts) : null,
          msg.tables ? JSON.stringify(msg.tables) : null,
          msg.codeBlocks ? JSON.stringify(msg.codeBlocks) : null,
          msg.planContent ?? null,
        ]
      );
    }
    await pool.query('UPDATE chat_sessions SET updated_at = NOW() WHERE id = $1', [sessionId]);
  }
}
