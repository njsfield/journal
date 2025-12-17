import { Database } from './database';

export interface UserAnalysis {
  analysisId: string;
  userId: string;
  summary: string;
  createdAt: Date;
}

export class UserAnalysisDAL {
  constructor(private database: Database) {}

  async createAnalysis(
    analysisId: string,
    userId: string,
    summary: string
  ): Promise<UserAnalysis> {
    const result = await this.database.query<UserAnalysis>(
      `INSERT INTO "user_analysis" ("analysisId", "userId", "summary", "createdAt")
       VALUES ($1, $2, $3, NOW())
       RETURNING "analysisId", "userId", "summary", "createdAt"`,
      [analysisId, userId, summary]
    );
    return result.rows[0];
  }

  async getLatestAnalysisByUserId(
    userId: string
  ): Promise<UserAnalysis | null> {
    const result = await this.database.query<UserAnalysis>(
      `SELECT "analysisId", "userId", "summary", "createdAt"
       FROM "user_analysis"
       WHERE "userId" = $1
       ORDER BY "createdAt" DESC
       LIMIT 1`,
      [userId]
    );
    return result.rows[0] || null;
  }

  async getAnalysesByUserId(
    userId: string,
    limit = 10
  ): Promise<UserAnalysis[]> {
    const result = await this.database.query<UserAnalysis>(
      `SELECT "analysisId", "userId", "summary", "createdAt"
       FROM "user_analysis"
       WHERE "userId" = $1
       ORDER BY "createdAt" DESC
       LIMIT $2`,
      [userId, limit]
    );
    return result.rows;
  }
}
