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

  async getJournalsByUserId(userId: string): Promise<Journal[]> {
    const result = await this.database.query<Journal>(
      'SELECT "journalId", "userId", "title", "body", "createdAt", "updatedAt" FROM "journal" WHERE "userId" = $1 ORDER BY "createdAt" DESC',
      [userId]
    );

    return result.rows;
  }
}
