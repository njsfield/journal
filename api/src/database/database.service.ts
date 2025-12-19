import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import {
  Database,
  DatabaseConfig,
  UserDAL,
  GoogleUserDAL,
  JournalDAL,
  UserAnalysisDAL,
  UserPromptsDAL,
} from '@journal/data-access-postgres';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private database: Database;
  public userDAL: UserDAL;
  public googleUserDAL: GoogleUserDAL;
  public journalDAL: JournalDAL;
  public userAnalysisDAL: UserAnalysisDAL;
  public userPromptsDAL: UserPromptsDAL;

  async onModuleInit() {
    const config: DatabaseConfig = {
      user: process.env.POSTGRES_USER || 'postgres',
      password: process.env.POSTGRES_PASSWORD || 'postgres',
      host: process.env.POSTGRES_HOST || 'localhost',
      port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
      database: process.env.POSTGRES_DB || 'journal',
    };

    this.logger.log(
      `Connecting to PostgreSQL at ${config.host}:${config.port}/${config.database}`
    );

    this.database = new Database(config);
    this.userDAL = new UserDAL(this.database);
    this.googleUserDAL = new GoogleUserDAL(this.database);
    this.journalDAL = new JournalDAL(this.database);
    this.userAnalysisDAL = new UserAnalysisDAL(this.database);
    this.userPromptsDAL = new UserPromptsDAL(this.database);

    this.logger.log('Database connection initialized successfully');
  }

  async onModuleDestroy() {
    this.logger.log('Closing database connection');
    await this.database.close();
    this.logger.log('Database connection closed');
  }

  getDatabase(): Database {
    return this.database;
  }
}
