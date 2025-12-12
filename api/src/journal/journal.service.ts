import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateJournalDto } from './dto/create-journal.dto';
import { Journal } from '@journal/data-access-postgres';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class JournalService {
  private readonly logger = new Logger(JournalService.name);

  constructor(private readonly databaseService: DatabaseService) {}

  async createJournal(
    userId: string,
    createJournalDto: CreateJournalDto
  ): Promise<Journal> {
    this.logger.log(`Creating journal for user ${userId}`);

    const journalId = uuidv4();

    const journal = await this.databaseService.journalDAL.createJournal({
      journalId,
      userId,
      title: createJournalDto.title,
      body: createJournalDto.body,
    });

    this.logger.log(`Journal created successfully with ID ${journalId}`);

    return journal;
  }

  async getJournalsByUserId(userId: string): Promise<Journal[]> {
    this.logger.log(`Fetching journals for user ${userId}`);
    return this.databaseService.journalDAL.getJournalsByUserId(userId);
  }
}
