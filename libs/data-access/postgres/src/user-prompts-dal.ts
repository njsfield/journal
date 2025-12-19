import { Database } from './database';

export interface UserPrompt {
  promptId: string;
  userId: string;
  prompt: string;
  acknowledgedAt: Date | null;
  createdAt: Date;
}

export class UserPromptsDAL {
  constructor(private database: Database) {}

  async createPrompt(promptId: string, userId: string, prompt: string): Promise<void> {
    await this.database.query(
      'INSERT INTO "user_prompts" ("promptId", "userId", "prompt") VALUES ($1, $2, $3)',
      [promptId, userId, prompt]
    );
  }

  async getLatestPromptForUser(userId: string): Promise<UserPrompt | null> {
    const result = await this.database.query<UserPrompt>(
      'SELECT * FROM "user_prompts" WHERE "userId" = $1 ORDER BY "createdAt" DESC LIMIT 1',
      [userId]
    );
    return result.rows[0] || null;
  }

  async getUnacknowledgedPromptForUser(userId: string): Promise<UserPrompt | null> {
    const result = await this.database.query<UserPrompt>(
      'SELECT * FROM "user_prompts" WHERE "userId" = $1 AND "acknowledgedAt" IS NULL ORDER BY "createdAt" DESC LIMIT 1',
      [userId]
    );
    return result.rows[0] || null;
  }

  async acknowledgePrompt(promptId: string): Promise<void> {
    await this.database.query(
      'UPDATE "user_prompts" SET "acknowledgedAt" = NOW() WHERE "promptId" = $1',
      [promptId]
    );
  }

  async getPromptsForUser(userId: string, limit: number = 10): Promise<UserPrompt[]> {
    const result = await this.database.query<UserPrompt>(
      'SELECT * FROM "user_prompts" WHERE "userId" = $1 ORDER BY "createdAt" DESC LIMIT $2',
      [userId, limit]
    );
    return result.rows;
  }

  async getAllUserIds(): Promise<string[]> {
    const result = await this.database.query<{userId: string}>('SELECT DISTINCT "userId" FROM "user"');
    return result.rows.map((row) => row.userId);
  }
}
