import { IUserRepository } from '@/domain/interfaces/IUserRepository';
import { User } from '@/domain/entities/User';
import { getPool } from './pool';

export class PgUserRepository implements IUserRepository {
  async findByEmail(email: string): Promise<User | null> {
    const pool = getPool();
    const result = await pool.query(
      'SELECT id, name, email, password, role, approved, disabled, created_at, last_login FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0] ? User.fromRow(result.rows[0]) : null;
  }

  async findById(id: number): Promise<User | null> {
    const pool = getPool();
    const result = await pool.query(
      'SELECT id, name, email, role, approved, disabled, created_at, last_login FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0] ? User.fromRow(result.rows[0]) : null;
  }

  async create(name: string, email: string, hashedPassword: string): Promise<User> {
    const pool = getPool();
    const result = await pool.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *',
      [name, email, hashedPassword]
    );
    return User.fromRow(result.rows[0]);
  }

  async updateLastLogin(id: number): Promise<void> {
    const pool = getPool();
    await pool.query('UPDATE users SET last_login = NOW() WHERE id = $1', [id]);
  }

  async getRole(id: number): Promise<string> {
    const pool = getPool();
    const res = await pool.query('SELECT role FROM users WHERE id = $1', [id]);
    return res.rows?.[0]?.role || 'user';
  }

  async listAll(
    page: number,
    limit: number,
    filter?: string,
    search?: string
  ): Promise<{ users: User[]; total: number }> {
    const pool = getPool();
    const offset = (page - 1) * limit;
    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIdx = 1;

    if (filter === 'approved') {
      conditions.push(`approved = TRUE AND disabled = FALSE`);
    } else if (filter === 'pending') {
      conditions.push(`approved = FALSE`);
    }

    if (search) {
      conditions.push(`(name ILIKE $${paramIdx} OR email ILIKE $${paramIdx})`);
      params.push(`%${search}%`);
      paramIdx++;
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const countRes = await pool.query(`SELECT COUNT(*) FROM users ${where}`, params);
    const total = parseInt(countRes.rows[0].count);

    params.push(limit, offset);
    const dataRes = await pool.query(
      `SELECT id, name, email, role, approved, disabled, created_at, last_login FROM users ${where} ORDER BY id DESC LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
      params
    );

    return { users: dataRes.rows.map(User.fromRow), total };
  }

  async updateApproval(id: number, approved: boolean): Promise<void> {
    const pool = getPool();
    await pool.query('UPDATE users SET approved = $1 WHERE id = $2', [approved, id]);
  }

  async updateDisabled(id: number, disabled: boolean): Promise<void> {
    const pool = getPool();
    await pool.query('UPDATE users SET disabled = $1 WHERE id = $2', [disabled, id]);
  }

  async updateName(id: number, name: string): Promise<User> {
    const pool = getPool();
    const res = await pool.query(
      'UPDATE users SET name = $1 WHERE id = $2 RETURNING id, name, email, role, approved, disabled, created_at, last_login',
      [name, id]
    );
    return User.fromRow(res.rows[0]);
  }
}
