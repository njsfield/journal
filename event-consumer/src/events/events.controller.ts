import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { AnalyticsService } from '../analytics/analytics.service';

interface JournalEvent {
  eventId: string;
  eventType: 'JOURNAL_CREATED' | 'JOURNAL_UPDATED' | 'JOURNAL_DELETED';
  timestamp: string;
  version: string;
  payload: {
    userId: string;
    journalId: string;
    title?: string;
    createdAt: string;
  };
}

@Controller()
export class EventsController {
  private readonly logger = new Logger(EventsController.name);
  private readonly processedEvents = new Set<string>();

  constructor(private readonly analyticsService: AnalyticsService) {}

  @EventPattern('journal.events')
  async handleJournalEvent(@Payload() event: JournalEvent) {
    try {
      this.logger.log(
        `Received event ${event.eventType} (eventId: ${event.eventId})`
      );

      // Check idempotency
      if (this.processedEvents.has(event.eventId)) {
        this.logger.log(`Event ${event.eventId} already processed, skipping`);
        return;
      }

      // Filter for JOURNAL_CREATED events
      if (event.eventType !== 'JOURNAL_CREATED') {
        this.logger.log(`Event type ${event.eventType} not handled, skipping`);
        return;
      }

      // Process the event
      const { userId, journalId } = event.payload;
      this.logger.log(
        `Processing JOURNAL_CREATED for journal ${journalId}, user ${userId}`
      );

      await this.analyticsService.generateAnalysisForJournal(userId, journalId);

      // Mark as processed
      this.processedEvents.add(event.eventId);
      this.logger.log(`Successfully processed event ${event.eventId}`);
    } catch (error) {
      this.logger.error(
        `Error processing journal event: ${error.message}`,
        error.stack
      );
      // Re-throw to trigger Kafka retry
      // Check if journal not found error - don't retry these
      if (error.message.includes('not found')) {
        this.processedEvents.add(event.eventId);
        this.logger.log(
          `Processed event ${event.eventId} but journal was not found, ignoring`
        );
        return;
      }

      throw error;
    }
  }
}
