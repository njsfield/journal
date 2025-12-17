import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { EventProducerService } from '../events/event-producer.service';
import { CreateJournalDto } from './dto/create-journal.dto';
import { UpdateJournalDto } from './dto/update-journal.dto';
import { PaginatedJournalsDto } from './dto/paginated-journals.dto';
import { JournalSummaryDto } from './dto/journal-summary.dto';
import { Journal } from '@journal/data-access-postgres';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class JournalService {
  private readonly logger = new Logger(JournalService.name);

  constructor(
    private readonly databaseService: DatabaseService,
    private readonly eventProducerService: EventProducerService
  ) {}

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

    // Publish event (fire-and-forget)
    this.eventProducerService
      .publishJournalCreatedEvent(
        userId,
        journalId,
        createJournalDto.title,
        journal.createdAt
      )
      .catch((error) => {
        // Already logged in EventProducerService, no need to re-throw
        this.logger.debug(`Event publishing handled by EventProducerService`);
      });

    return journal;
  }

  async getJournalsByUserId(
    userId: string,
    page: number = 1,
    pageSize: number = 10
  ): Promise<PaginatedJournalsDto> {
    this.logger.log(
      `Fetching journals for user ${userId} (page: ${page}, pageSize: ${pageSize})`
    );

    const [journals, total] = await Promise.all([
      this.databaseService.journalDAL.getJournalsByUserId(userId, {
        page,
        pageSize,
      }),
      this.databaseService.journalDAL.getJournalsCountByUserId(userId),
    ]);

    const journalSummaries = journals.map(
      (journal) =>
        new JournalSummaryDto(
          journal.journalId,
          journal.body,
          journal.createdAt,
          journal.title
        )
    );

    return new PaginatedJournalsDto(journalSummaries, page, pageSize, total);
  }

  async getJournalById(
    userId: string,
    journalId: string
  ): Promise<Journal | null> {
    this.logger.log(`Fetching journal ${journalId} for user ${userId}`);

    const journal = await this.databaseService.journalDAL.getJournalById(
      journalId
    );

    if (!journal || journal.userId !== userId) {
      return null;
    }

    return journal;
  }

  async updateJournal(
    userId: string,
    journalId: string,
    updateJournalDto: UpdateJournalDto
  ): Promise<Journal> {
    this.logger.log(`Updating journal ${journalId} for user ${userId}`);

    const journal = await this.databaseService.journalDAL.updateJournal(
      journalId,
      userId,
      updateJournalDto
    );

    if (!journal) {
      throw new NotFoundException('Journal not found');
    }

    this.logger.log(`Journal ${journalId} updated successfully`);

    return journal;
  }
}
