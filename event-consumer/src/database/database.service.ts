import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import {
  Database,
  DatabaseConfig,
  JournalDAL,
  UserAnalysisDAL,
} from '@journal/data-access-postgres';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private database: Database;
  public journalDAL: JournalDAL;
  public userAnalysisDAL: UserAnalysisDAL;

  async onModuleInit() {
    const config: DatabaseConfig = {
      host: process.env.POSTGRES_HOST || 'localhost',
      port: parseInt(process.env.POSTGRES_PORT || '5433', 10),
      database: process.env.POSTGRES_DB || 'journal',
      user: process.env.POSTGRES_USER || 'postgres',
      password: process.env.POSTGRES_PASSWORD || 'postgres',
    };

    this.logger.log(
      `Connecting to PostgreSQL at ${config.host}:${config.port}/${config.database}`
    );

    this.database = new Database(config);
    this.journalDAL = new JournalDAL(this.database);
    this.userAnalysisDAL = new UserAnalysisDAL(this.database);

    this.logger.log('Database connection initialized successfully');
  }

  async onModuleDestroy() {
    this.logger.log('Closing database connection');
    await this.database.close();
    this.logger.log('Database connection closed');
  }
}
