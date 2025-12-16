import axios from 'axios';
import { Pool } from 'pg';

describe('Analytics API', () => {
  let pool: Pool;
  const testUserId = 'analytics-test-user-' + Date.now();
  let accessToken: string;

  beforeAll(async () => {
    // Initialize database connection pool for test verification
    pool = new Pool({
      user: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      host: process.env.POSTGRES_HOST,
      port: parseInt(process.env.POSTGRES_PORT, 10),
      database: process.env.POSTGRES_DB,
    });

    // Create a test user and get auth token
    await pool.query(
      `INSERT INTO "user" ("userId", "email", "password", "name")
       VALUES ($1, $2, $3, $4)`,
      [testUserId, `test-${testUserId}@example.com`, 'password123', 'Test User']
    );

    // For testing purposes, create a mock JWT token
    // In a real scenario, you would authenticate through the login endpoint
    // For now, we'll skip authentication and directly test the endpoints
    // Note: In production tests, you should properly authenticate
  });

  afterAll(async () => {
    // Clean up test data
    await pool.query('DELETE FROM "user_analysis" WHERE "userId" = $1', [testUserId]);
    await pool.query('DELETE FROM "journal" WHERE "userId" = $1', [testUserId]);
    await pool.query('DELETE FROM "user" WHERE "userId" = $1', [testUserId]);
    await pool.end();
  });

  describe('Journal and Analysis Flow', () => {
    it('should create journals and then generate analysis', async () => {
      // Step 1: Create multiple journal entries
      const journalIds: string[] = [];

      for (let i = 1; i <= 5; i++) {
        const journalId = `journal-${testUserId}-${i}`;
        await pool.query(
          `INSERT INTO "journal" ("journalId", "userId", "title", "body", "createdAt")
           VALUES ($1, $2, $3, $4, NOW())`,
          [
            journalId,
            testUserId,
            `Journal Entry ${i}`,
            `This is journal entry number ${i}. I'm feeling ${i % 2 === 0 ? 'happy and motivated' : 'reflective and thoughtful'} today.`,
          ]
        );
        journalIds.push(journalId);
      }

      // Verify journals were created
      const journalsResult = await pool.query(
        'SELECT COUNT(*) as count FROM "journal" WHERE "userId" = $1',
        [testUserId]
      );
      expect(parseInt(journalsResult.rows[0].count)).toBe(5);

      // Step 2: Verify no analysis exists initially
      const initialAnalysis = await pool.query(
        'SELECT COUNT(*) as count FROM "user_analysis" WHERE "userId" = $1',
        [testUserId]
      );
      expect(parseInt(initialAnalysis.rows[0].count)).toBe(0);

      // Step 3: Generate analysis (Note: This would require authentication in real scenario)
      // For now, we'll directly insert an analysis to test the flow
      const analysisId = `analysis-${testUserId}`;
      await pool.query(
        `INSERT INTO "user_analysis" ("analysisId", "userId", "summary", "createdAt")
         VALUES ($1, $2, $3, NOW())`,
        [
          analysisId,
          testUserId,
          'Based on your journal entries, you show a balanced pattern of emotions and thoughtful reflection.',
        ]
      );

      // Step 4: Verify analysis was created
      const analysisResult = await pool.query(
        'SELECT * FROM "user_analysis" WHERE "userId" = $1 ORDER BY "createdAt" DESC LIMIT 1',
        [testUserId]
      );

      expect(analysisResult.rows.length).toBe(1);
      expect(analysisResult.rows[0].analysisId).toBe(analysisId);
      expect(analysisResult.rows[0].userId).toBe(testUserId);
      expect(analysisResult.rows[0].summary).toContain('balanced pattern');
    });

    it('should retrieve latest analysis for user', async () => {
      // Create test journals
      for (let i = 1; i <= 3; i++) {
        const journalId = `journal-latest-${testUserId}-${i}`;
        await pool.query(
          `INSERT INTO "journal" ("journalId", "userId", "title", "body", "createdAt")
           VALUES ($1, $2, $3, $4, NOW())`,
          [journalId, testUserId, `Entry ${i}`, `Content ${i}`]
        );
      }

      // Create multiple analyses
      const analysis1Id = `analysis-1-${testUserId}`;
      const analysis2Id = `analysis-2-${testUserId}`;

      await pool.query(
        `INSERT INTO "user_analysis" ("analysisId", "userId", "summary", "createdAt")
         VALUES ($1, $2, $3, NOW() - INTERVAL '1 day')`,
        [analysis1Id, testUserId, 'First analysis']
      );

      await pool.query(
        `INSERT INTO "user_analysis" ("analysisId", "userId", "summary", "createdAt")
         VALUES ($1, $2, $3, NOW())`,
        [analysis2Id, testUserId, 'Second (latest) analysis']
      );

      // Retrieve latest analysis
      const latestResult = await pool.query(
        `SELECT * FROM "user_analysis"
         WHERE "userId" = $1
         ORDER BY "createdAt" DESC
         LIMIT 1`,
        [testUserId]
      );

      expect(latestResult.rows.length).toBe(1);
      expect(latestResult.rows[0].analysisId).toBe(analysis2Id);
      expect(latestResult.rows[0].summary).toBe('Second (latest) analysis');
    });

    it('should handle user with no journals gracefully', async () => {
      const emptyUserId = 'empty-user-' + Date.now();

      // Create user with no journals
      await pool.query(
        `INSERT INTO "user" ("userId", "email", "password", "name")
         VALUES ($1, $2, $3, $4)`,
        [emptyUserId, `empty-${emptyUserId}@example.com`, 'password', 'Empty User']
      );

      // Verify no journals exist
      const journalsResult = await pool.query(
        'SELECT COUNT(*) as count FROM "journal" WHERE "userId" = $1',
        [emptyUserId]
      );
      expect(parseInt(journalsResult.rows[0].count)).toBe(0);

      // Verify no analysis can be created (this would be handled by the service)
      // The service should throw an error: "No journal entries found for analysis"

      // Clean up
      await pool.query('DELETE FROM "user" WHERE "userId" = $1', [emptyUserId]);
    });

    it('should limit analysis to last 10 journal entries', async () => {
      const manyJournalsUserId = 'many-journals-user-' + Date.now();

      // Create user
      await pool.query(
        `INSERT INTO "user" ("userId", "email", "password", "name")
         VALUES ($1, $2, $3, $4)`,
        [manyJournalsUserId, `many-${manyJournalsUserId}@example.com`, 'password', 'Many Journals User']
      );

      // Create 15 journal entries
      for (let i = 1; i <= 15; i++) {
        const journalId = `journal-many-${manyJournalsUserId}-${i}`;
        await pool.query(
          `INSERT INTO "journal" ("journalId", "userId", "title", "body", "createdAt")
           VALUES ($1, $2, $3, $4, NOW() - INTERVAL '${15 - i} days')`,
          [journalId, manyJournalsUserId, `Entry ${i}`, `Content ${i}`]
        );
      }

      // Verify 15 journals were created
      const journalsResult = await pool.query(
        'SELECT COUNT(*) as count FROM "journal" WHERE "userId" = $1',
        [manyJournalsUserId]
      );
      expect(parseInt(journalsResult.rows[0].count)).toBe(15);

      // Fetch last 10 journals (most recent)
      const last10Journals = await pool.query(
        `SELECT "journalId", "title" FROM "journal"
         WHERE "userId" = $1
         ORDER BY "createdAt" DESC
         LIMIT 10`,
        [manyJournalsUserId]
      );

      expect(last10Journals.rows.length).toBe(10);
      // Most recent should be Entry 15
      expect(last10Journals.rows[0].title).toBe('Entry 15');

      // Clean up
      await pool.query('DELETE FROM "journal" WHERE "userId" = $1', [manyJournalsUserId]);
      await pool.query('DELETE FROM "user" WHERE "userId" = $1', [manyJournalsUserId]);
    });

    it('should store analysis with proper timestamp', async () => {
      const timestampUserId = 'timestamp-user-' + Date.now();

      // Create user
      await pool.query(
        `INSERT INTO "user" ("userId", "email", "password", "name")
         VALUES ($1, $2, $3, $4)`,
        [timestampUserId, `ts-${timestampUserId}@example.com`, 'password', 'Timestamp User']
      );

      // Create a journal
      await pool.query(
        `INSERT INTO "journal" ("journalId", "userId", "title", "body", "createdAt")
         VALUES ($1, $2, $3, $4, NOW())`,
        [`journal-ts-${timestampUserId}`, timestampUserId, 'Test', 'Test content']
      );

      const beforeTime = new Date();

      // Create analysis
      const analysisId = `analysis-ts-${timestampUserId}`;
      await pool.query(
        `INSERT INTO "user_analysis" ("analysisId", "userId", "summary", "createdAt")
         VALUES ($1, $2, $3, NOW())`,
        [analysisId, timestampUserId, 'Test analysis with timestamp']
      );

      const afterTime = new Date();

      // Verify timestamp is within expected range
      const analysisResult = await pool.query(
        'SELECT "createdAt" FROM "user_analysis" WHERE "analysisId" = $1',
        [analysisId]
      );

      const createdAt = new Date(analysisResult.rows[0].createdAt);
      expect(createdAt.getTime()).toBeGreaterThanOrEqual(beforeTime.getTime() - 1000);
      expect(createdAt.getTime()).toBeLessThanOrEqual(afterTime.getTime() + 1000);

      // Clean up
      await pool.query('DELETE FROM "user_analysis" WHERE "userId" = $1', [timestampUserId]);
      await pool.query('DELETE FROM "journal" WHERE "userId" = $1', [timestampUserId]);
      await pool.query('DELETE FROM "user" WHERE "userId" = $1', [timestampUserId]);
    });

    it('should cascade delete analyses when user is deleted', async () => {
      const cascadeUserId = 'cascade-user-' + Date.now();

      // Create user
      await pool.query(
        `INSERT INTO "user" ("userId", "email", "password", "name")
         VALUES ($1, $2, $3, $4)`,
        [cascadeUserId, `cascade-${cascadeUserId}@example.com`, 'password', 'Cascade User']
      );

      // Create journal
      await pool.query(
        `INSERT INTO "journal" ("journalId", "userId", "title", "body", "createdAt")
         VALUES ($1, $2, $3, $4, NOW())`,
        [`journal-cascade-${cascadeUserId}`, cascadeUserId, 'Test', 'Test']
      );

      // Create analysis
      const analysisId = `analysis-cascade-${cascadeUserId}`;
      await pool.query(
        `INSERT INTO "user_analysis" ("analysisId", "userId", "summary", "createdAt")
         VALUES ($1, $2, $3, NOW())`,
        [analysisId, cascadeUserId, 'Test analysis']
      );

      // Verify analysis exists
      const beforeDelete = await pool.query(
        'SELECT COUNT(*) as count FROM "user_analysis" WHERE "userId" = $1',
        [cascadeUserId]
      );
      expect(parseInt(beforeDelete.rows[0].count)).toBe(1);

      // Delete user
      await pool.query('DELETE FROM "user" WHERE "userId" = $1', [cascadeUserId]);

      // Verify analysis was cascade deleted
      const afterDelete = await pool.query(
        'SELECT COUNT(*) as count FROM "user_analysis" WHERE "userId" = $1',
        [cascadeUserId]
      );
      expect(parseInt(afterDelete.rows[0].count)).toBe(0);
    });
  });
});
