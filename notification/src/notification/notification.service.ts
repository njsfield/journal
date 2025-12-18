import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { NotificationGateway } from '../gateway/notification.gateway';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);
  private readonly isDebug = process.env.LOG_LEVEL === 'debug';

  constructor(
    private databaseService: DatabaseService,
    private notificationGateway: NotificationGateway,
  ) {}

  async handleAnalysisUpdated(event: {
    userId: string;
    analysisId: string;
    createdAt: string;
  }) {
    this.logger.log(`Processing analysis update for user ${event.userId}`);

    if (this.isDebug) {
      this.logger.debug(`Event details: ${JSON.stringify(event)}`);
    }

    // Step 1: Check user preference (create default if not exists)
    let preference = await this.databaseService.userPreferenceDAL.getPreference(
      event.userId
    );

    if (!preference) {
      this.logger.log(`No preference found for user ${event.userId}, creating default`);
      await this.databaseService.userPreferenceDAL.createPreference(
        event.userId,
        'web-app-notification'
      );
      preference = 'web-app-notification';
    }

    if (preference !== 'web-app-notification') {
      this.logger.log(`User ${event.userId} has preference ${preference}, skipping web notification`);
      return;
    }

    // Step 2: Create notification record
    const notificationId = `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    await this.databaseService.userNotificationDAL.createNotification(
      notificationId,
      event.userId,
      event.analysisId
    );

    this.logger.log(`Created notification record ${notificationId}`);

    // Step 3: Emit Socket.IO event
    const payload = {
      message: 'Your analysis has been updated',
      analysisId: event.analysisId,
      notificationId,
      createdAt: event.createdAt,
    };

    if (this.isDebug) {
      this.logger.debug(`Emitting payload: ${JSON.stringify(payload)}`);
    }

    this.notificationGateway.emitToUser(event.userId, 'analysis.updated', payload);

    this.logger.log(`Notification sent to user ${event.userId}`);
  }
}
