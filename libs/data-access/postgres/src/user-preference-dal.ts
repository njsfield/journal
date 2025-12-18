import { Pool } from 'pg';

export class UserPreferenceDAL {
  constructor(private pool: Pool) {}

  async getPreference(userId: string): Promise<string | null> {
    const result = await this.pool.query(
      'SELECT "preference" FROM "user_preference" WHERE "userId" = $1',
      [userId]
    );
    return result.rows[0]?.preference || null;
  }

  async createPreference(userId: string, preference: string = 'web-app-notification') {
    await this.pool.query(
      'INSERT INTO "user_preference" ("userId", "preference") VALUES ($1, $2) ON CONFLICT ("userId") DO NOTHING',
      [userId, preference]
    );
  }

  async updatePreference(userId: string, preference: string) {
    await this.pool.query(
      'UPDATE "user_preference" SET "preference" = $1, "updatedAt" = NOW() WHERE "userId" = $2',
      [preference, userId]
    );
  }
}
