import { Database } from './database';

export interface GoogleUser {
  userId: string;
  googleId: string;
  refreshToken?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class GoogleUserDAL {
  constructor(private database: Database) {}

  async getGoogleUserByUserId(userId: string): Promise<GoogleUser | null> {
    const result = await this.database.query<GoogleUser>(
      'SELECT "userId", "googleId", "refreshToken", "createdAt", "updatedAt" FROM "googleUser" WHERE "userId" = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }

  async getGoogleUserByGoogleId(googleId: string): Promise<GoogleUser | null> {
    const result = await this.database.query<GoogleUser>(
      `SELECT "userId", "googleId", "refreshToken", "createdAt", "updatedAt"
       FROM "googleUser"
       WHERE "googleId" = $1`,
      [googleId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }

  async createGoogleUser(googleUserData: {
    userId: string;
    googleId: string;
    refreshToken?: string;
  }): Promise<GoogleUser> {
    const result = await this.database.query<GoogleUser>(
      `INSERT INTO "googleUser" ("userId", "googleId", "refreshToken", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, NOW(), NOW())
       RETURNING "userId", "googleId", "refreshToken", "createdAt", "updatedAt"`,
      [
        googleUserData.userId,
        googleUserData.googleId,
        googleUserData.refreshToken || null,
      ]
    );

    return result.rows[0];
  }

  async updateRefreshToken(
    userId: string,
    refreshToken: string | null
  ): Promise<GoogleUser> {
    const result = await this.database.query<GoogleUser>(
      `UPDATE "googleUser"
       SET "refreshToken" = $1, "updatedAt" = NOW()
       WHERE "userId" = $2
       RETURNING "userId", "googleId", "refreshToken", "createdAt", "updatedAt"`,
      [refreshToken, userId]
    );

    return result.rows[0];
  }

  async deleteGoogleUser(userId: string): Promise<void> {
    await this.database.query('DELETE FROM "googleUser" WHERE "userId" = $1', [
      userId,
    ]);
  }
}
