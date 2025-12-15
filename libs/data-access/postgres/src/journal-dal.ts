import { Database } from './database';

export interface Journal {
  journalId: string;
  userId: string;
  title?: string;
  body: string;
  createdAt: Date;
  updatedAt: Date;
}

export class JournalDAL {
  constructor(private database: Database) {}

  async createJournal(journalData: {
    journalId: string;
    userId: string;
    title?: string;
    body: string;
  }): Promise<Journal> {
    const result = await this.database.query<Journal>(
      `INSERT INTO "journal" ("journalId", "userId", "title", "body", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, NOW(), NOW())
       RETURNING "journalId", "userId", "title", "body", "createdAt", "updatedAt"`,
      [
        journalData.journalId,
        journalData.userId,
        journalData.title || null,
        journalData.body,
      ]
    );

    return result.rows[0];
  }

  async getJournalById(journalId: string): Promise<Journal | null> {
    const result = await this.database.query<Journal>(
      'SELECT "journalId", "userId", "title", "body", "createdAt", "updatedAt" FROM "journal" WHERE "journalId" = $1',
      [journalId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }

  async getJournalsByUserId(
    userId: string,
    options?: { page?: number; pageSize?: number }
  ): Promise<Journal[]> {
    const page = options?.page || 1;
    const pageSize = options?.pageSize || 10;
    const offset = (page - 1) * pageSize;

    const result = await this.database.query<Journal>(
      'SELECT "journalId", "userId", "title", "body", "createdAt", "updatedAt" FROM "journal" WHERE "userId" = $1 ORDER BY "createdAt" DESC LIMIT $2 OFFSET $3',
      [userId, pageSize, offset]
    );

    return result.rows;
  }

  async getJournalsCountByUserId(userId: string): Promise<number> {
    const result = await this.database.query<{ count: string }>(
      'SELECT COUNT(*) as count FROM "journal" WHERE "userId" = $1',
      [userId]
    );

    return parseInt(result.rows[0].count, 10);
  }

  async updateJournal(
    journalId: string,
    userId: string,
    journalData: { title?: string; body?: string }
  ): Promise<Journal | null> {
    const updates: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (journalData.title !== undefined) {
      updates.push(`"title" = $${paramIndex++}`);
      values.push(journalData.title || null);
    }

    if (journalData.body !== undefined) {
      updates.push(`"body" = $${paramIndex++}`);
      values.push(journalData.body);
    }

    if (updates.length === 0) {
      return this.getJournalById(journalId);
    }

    updates.push(`"updatedAt" = NOW()`);
    values.push(journalId, userId);

    const result = await this.database.query<Journal>(
      `UPDATE "journal"
       SET ${updates.join(', ')}
       WHERE "journalId" = $${paramIndex} AND "userId" = $${paramIndex + 1}
       RETURNING "journalId", "userId", "title", "body", "createdAt", "updatedAt"`,
      values
    );

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }
}
