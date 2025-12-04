import { Database } from './database';

export interface User {
  userId: string;
  email?: string;
  name?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class UserDAL {
  constructor(private database: Database) {}

  async getUserById(userId: string): Promise<User | null> {
    const result = await this.database.query<User>(
      'SELECT "userId", "email", "name", "createdAt", "updatedAt" FROM "user" WHERE "userId" = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const result = await this.database.query<User>(
      'SELECT "userId", "email", "name", "createdAt", "updatedAt" FROM "user" WHERE "email" = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }

  async getAllUsers(): Promise<User[]> {
    const result = await this.database.query<User>(
      'SELECT "userId", "email", "name", "createdAt", "updatedAt" FROM "user"'
    );

    return result.rows;
  }

  async createUser(userData: {
    userId: string;
    email: string;
    name?: string;
  }): Promise<User> {
    const result = await this.database.query<User>(
      `INSERT INTO "user" ("userId", "email", "name", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, NOW(), NOW())
       RETURNING "userId", "email", "name", "createdAt", "updatedAt"`,
      [userData.userId, userData.email, userData.name || null]
    );

    return result.rows[0];
  }

  async updateUser(
    userId: string,
    userData: { email?: string; name?: string }
  ): Promise<User> {
    const updates: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (userData.email !== undefined) {
      updates.push(`"email" = $${paramIndex++}`);
      values.push(userData.email);
    }

    if (userData.name !== undefined) {
      updates.push(`"name" = $${paramIndex++}`);
      values.push(userData.name);
    }

    updates.push(`"updatedAt" = NOW()`);
    values.push(userId);

    const result = await this.database.query<User>(
      `UPDATE "user"
       SET ${updates.join(', ')}
       WHERE "userId" = $${paramIndex}
       RETURNING "userId", "email", "name", "createdAt", "updatedAt"`,
      values
    );

    return result.rows[0];
  }
}
