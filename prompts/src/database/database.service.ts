import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import {
  Database,
  DatabaseConfig,
  UserPromptsDAL,
  UserAnalysisDAL,
  JournalDAL,
} from '@journal/data-access-postgres';

@Injectable()
export class DatabaseService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseService.name);
  private database: Database;
  public userPromptsDAL: UserPromptsDAL;
  public userAnalysisDAL: UserAnalysisDAL;
  public journalDAL: JournalDAL;

  async onModuleInit() {
    const config: DatabaseConfig = {
      host: process.env.POSTGRES_HOST || 'localhost',
      port: parseInt(process.env.POSTGRES_PORT || '5433'),
      database: process.env.POSTGRES_DB || 'journal',
      user: process.env.POSTGRES_USER || 'postgres',
      password: process.env.POSTGRES_PASSWORD || 'postgres',
    };

    this.database = new Database(config);
    this.userPromptsDAL = new UserPromptsDAL(this.database);
    this.userAnalysisDAL = new UserAnalysisDAL(this.database);
    this.journalDAL = new JournalDAL(this.database);

    this.logger.log('Database connection established');
  }

  async close() {
    await this.database.close();
    this.logger.log('Database connection closed');
  }
}
