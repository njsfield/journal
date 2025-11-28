import axios from 'axios';
import { Pool } from 'pg';

describe('User API', () => {
  let pool: Pool;

  beforeAll(() => {
    // Initialize database connection pool for test verification
    pool = new Pool({
      user: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      host: process.env.POSTGRES_HOST,
      port: parseInt(process.env.POSTGRES_PORT, 10),
      database: process.env.POSTGRES_DB,
    });
  });

  afterAll(async () => {
    await pool.end();
  });

  it('GET /user/123 returns user from database', async () => {
    // First verify that the user exists in the database
    const dbResult = await pool.query(
      'SELECT "userId" FROM "user" WHERE "userId" = $1',
      ['123']
    );
    expect(dbResult.rows.length).toBe(1);
    expect(dbResult.rows[0].userId).toBe('123');

    // Now test the API endpoint
    const res = await axios.get('/user/123');
    expect(res.status).toBe(200);
    expect(res.data).toEqual({ userId: '123' });
  });

  it('GET /user/999 returns 404 for non-existent user', async () => {
    try {
      await axios.get('/user/999');
      fail('Expected request to fail with 404');
    } catch (error: any) {
      expect(error.response.status).toBe(404);
      expect(error.response.data.message).toContain(
        'User with ID 999 not found'
      );
    }
  });
});
