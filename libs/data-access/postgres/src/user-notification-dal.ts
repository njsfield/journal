import { Pool } from 'pg';

export interface UserNotification {
  notificationId: string;
  userId: string;
  analysisId: string;
  isRead: boolean;
  createdAt: Date;
  readAt: Date | null;
}

export class UserNotificationDAL {
  constructor(private pool: Pool) {}

  async createNotification(
    notificationId: string,
    userId: string,
    analysisId: string
  ): Promise<void> {
    await this.pool.query(
      'INSERT INTO "user_notification" ("notificationId", "userId", "analysisId") VALUES ($1, $2, $3)',
      [notificationId, userId, analysisId]
    );
  }

  async markAsRead(notificationId: string): Promise<void> {
    await this.pool.query(
      'UPDATE "user_notification" SET "isRead" = true, "readAt" = NOW() WHERE "notificationId" = $1',
      [notificationId]
    );
  }

  async markAllAsReadForUser(userId: string): Promise<void> {
    await this.pool.query(
      'UPDATE "user_notification" SET "isRead" = true, "readAt" = NOW() WHERE "userId" = $1 AND "isRead" = false',
      [userId]
    );
  }

  async getUnreadNotifications(userId: string): Promise<UserNotification[]> {
    const result = await this.pool.query(
      'SELECT * FROM "user_notification" WHERE "userId" = $1 AND "isRead" = false ORDER BY "createdAt" DESC',
      [userId]
    );
    return result.rows;
  }

  async getUnreadCount(userId: string): Promise<number> {
    const result = await this.pool.query(
      'SELECT COUNT(*) as count FROM "user_notification" WHERE "userId" = $1 AND "isRead" = false',
      [userId]
    );
    return parseInt(result.rows[0].count);
  }
}
