import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { Pool } from 'pg';
import {
  UserPreferenceDAL,
  UserNotificationDAL,
} from '@journal/data-access-postgres';

@Injectable()
export class DatabaseService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseService.name);
  private pool: Pool;
  public userPreferenceDAL: UserPreferenceDAL;
  public userNotificationDAL: UserNotificationDAL;

  async onModuleInit() {
    this.pool = new Pool({
      host: process.env.POSTGRES_HOST || 'localhost',
      port: parseInt(process.env.POSTGRES_PORT || '5433'),
      database: process.env.POSTGRES_DB || 'journal',
      user: process.env.POSTGRES_USER || 'postgres',
      password: process.env.POSTGRES_PASSWORD || 'postgres',
    });

    this.userPreferenceDAL = new UserPreferenceDAL(this.pool);
    this.userNotificationDAL = new UserNotificationDAL(this.pool);

    this.logger.log('Database connection established');
  }
}
