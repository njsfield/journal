import { Database } from './database';

export interface User {
  userId: string;
}

export class UserDAL {
  constructor(private database: Database) {}

  async getUserById(userId: string): Promise<User | null> {
    const result = await this.database.query<User>(
      'SELECT "userId" FROM "user" WHERE "userId" = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }

  async getAllUsers(): Promise<User[]> {
    const result = await this.database.query<User>(
      'SELECT "userId" FROM "user"'
    );

    return result.rows;
  }
}
