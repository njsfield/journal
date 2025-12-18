import { Test, TestingModule } from '@nestjs/testing';
import { EventsController } from './events.controller';
import { AnalyticsService } from '../analytics/analytics.service';

// Create a type for the mocked AnalyticsService
type MockedAnalyticsService = {
  generateAnalysisForJournal: jest.MockedFunction<any>;
};

describe('EventsController', () => {
  let controller: EventsController;
  let analyticsService: MockedAnalyticsService;

  const mockJournalEvent = {
    eventId: 'event-123',
    eventType: 'JOURNAL_CREATED' as const,
    timestamp: '2025-01-01T10:00:00Z',
    version: '1.0',
    payload: {
      userId: 'user-456',
      journalId: 'journal-789',
      title: 'Test Journal',
      createdAt: '2025-01-01T09:00:00Z',
    },
  };

  beforeEach(async () => {
    const mockAnalyticsService = {
      generateAnalysisForJournal: jest.fn() as jest.MockedFunction<any>,
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventsController],
      providers: [
        {
          provide: AnalyticsService,
          useValue: mockAnalyticsService,
        },
      ],
    }).compile();

    controller = module.get<EventsController>(EventsController);
    analyticsService = module.get(AnalyticsService) as MockedAnalyticsService;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('handleJournalEvent - Happy Path', () => {
    it('should process JOURNAL_CREATED event successfully', async () => {
      // Arrange
      analyticsService.generateAnalysisForJournal.mockResolvedValue(undefined);

      // Act
      await controller.handleJournalEvent(mockJournalEvent);

      // Assert
      expect(analyticsService.generateAnalysisForJournal).toHaveBeenCalledWith(
        'user-456',
        'journal-789'
      );
      expect(analyticsService.generateAnalysisForJournal).toHaveBeenCalledTimes(
        1
      );
    });

    it('should log event details when processing', async () => {
      // Arrange
      analyticsService.generateAnalysisForJournal.mockResolvedValue(undefined);
      const logSpy = jest.spyOn(controller['logger'], 'log');

      // Act
      await controller.handleJournalEvent(mockJournalEvent);

      // Assert
      expect(logSpy).toHaveBeenCalledWith(
        'Received event JOURNAL_CREATED (eventId: event-123)'
      );
      expect(logSpy).toHaveBeenCalledWith(
        'Processing JOURNAL_CREATED for journal journal-789, user user-456'
      );
      expect(logSpy).toHaveBeenCalledWith(
        'Successfully processed event event-123'
      );
    });
  });

  describe('handleJournalEvent - Idempotency', () => {
    it('should skip processing duplicate event', async () => {
      // Arrange
      analyticsService.generateAnalysisForJournal.mockResolvedValue(undefined);
      const logSpy = jest.spyOn(controller['logger'], 'log');

      // Act - Process event twice
      await controller.handleJournalEvent(mockJournalEvent);
      await controller.handleJournalEvent(mockJournalEvent);

      // Assert - Should only call service once
      expect(analyticsService.generateAnalysisForJournal).toHaveBeenCalledTimes(
        1
      );
      expect(logSpy).toHaveBeenCalledWith(
        'Event event-123 already processed, skipping'
      );
    });

    it('should process different events with different eventIds', async () => {
      // Arrange
      analyticsService.generateAnalysisForJournal.mockResolvedValue(undefined);
      const event1 = { ...mockJournalEvent, eventId: 'event-001' };
      const event2 = { ...mockJournalEvent, eventId: 'event-002' };

      // Act
      await controller.handleJournalEvent(event1);
      await controller.handleJournalEvent(event2);

      // Assert - Should process both
      expect(analyticsService.generateAnalysisForJournal).toHaveBeenCalledTimes(
        2
      );
    });
  });

  describe('handleJournalEvent - Event Filtering', () => {
    it('should skip non-JOURNAL_CREATED events', async () => {
      // Arrange
      const updateEvent = {
        ...mockJournalEvent,
        eventType: 'JOURNAL_UPDATED' as const,
        eventId: 'event-update-123',
      };
      const logSpy = jest.spyOn(controller['logger'], 'log');

      // Act
      await controller.handleJournalEvent(updateEvent);

      // Assert
      expect(
        analyticsService.generateAnalysisForJournal
      ).not.toHaveBeenCalled();
      expect(logSpy).toHaveBeenCalledWith(
        'Event type JOURNAL_UPDATED not handled, skipping'
      );
    });

    it('should skip JOURNAL_DELETED events', async () => {
      // Arrange
      const deleteEvent = {
        ...mockJournalEvent,
        eventType: 'JOURNAL_DELETED' as const,
        eventId: 'event-delete-456',
      };

      // Act
      await controller.handleJournalEvent(deleteEvent);

      // Assert
      expect(
        analyticsService.generateAnalysisForJournal
      ).not.toHaveBeenCalled();
    });
  });

  describe('handleJournalEvent - Error Handling', () => {
    it('should throw error when analytics service fails', async () => {
      // Arrange
      const error = new Error('Analytics service failed');
      analyticsService.generateAnalysisForJournal.mockRejectedValue(error);
      const errorSpy = jest.spyOn(controller['logger'], 'error');

      // Act & Assert
      await expect(
        controller.handleJournalEvent(mockJournalEvent)
      ).rejects.toThrow('Analytics service failed');

      expect(errorSpy).toHaveBeenCalledWith(
        'Error processing journal event: Analytics service failed',
        expect.any(String)
      );
    });

    it('should throw error when database is unavailable', async () => {
      // Arrange
      const dbError = new Error('Database connection lost');
      analyticsService.generateAnalysisForJournal.mockRejectedValue(dbError);

      // Act & Assert
      await expect(
        controller.handleJournalEvent(mockJournalEvent)
      ).rejects.toThrow('Database connection lost');

      // Verify error is re-thrown for Kafka retry
      expect(analyticsService.generateAnalysisForJournal).toHaveBeenCalled();
    });

    it('should throw error when OpenAI service fails', async () => {
      // Arrange
      const openAiError = new Error(
        'OpenAI API error: 500 Internal Server Error'
      );
      analyticsService.generateAnalysisForJournal.mockRejectedValue(
        openAiError
      );

      // Act & Assert
      await expect(
        controller.handleJournalEvent(mockJournalEvent)
      ).rejects.toThrow('OpenAI API error');
    });

    it('should log error details when processing fails', async () => {
      // Arrange
      const error = new Error('Processing failed');
      analyticsService.generateAnalysisForJournal.mockRejectedValue(error);
      const errorSpy = jest.spyOn(controller['logger'], 'error');

      // Act
      try {
        await controller.handleJournalEvent(mockJournalEvent);
      } catch (err) {
        console.warn('Caught expected error', err);
      }

      // Assert
      expect(errorSpy).toHaveBeenCalledWith(
        'Error processing journal event: Processing failed',
        expect.any(String)
      );
    });

    it('should not retry when journal is not found', async () => {
      // Arrange
      const notFoundError = new Error('Journal not found');
      analyticsService.generateAnalysisForJournal.mockRejectedValue(
        notFoundError
      );
      const errorSpy = jest.spyOn(controller['logger'], 'error');
      const logSpy = jest.spyOn(controller['logger'], 'log');

      // Act - Should NOT throw (no retry)
      await controller.handleJournalEvent(mockJournalEvent);

      // Assert
      expect(errorSpy).toHaveBeenCalledWith(
        'Error processing journal event: Journal not found',
        expect.any(String)
      );
      expect(logSpy).toHaveBeenCalledWith(
        'Processed event event-123 but journal was not found, ignoring'
      );
      expect(analyticsService.generateAnalysisForJournal).toHaveBeenCalledTimes(
        1
      );
    });

    it('should mark event as processed when journal not found to prevent retries', async () => {
      // Arrange
      const notFoundError = new Error('Journal with ID journal-999 not found');
      analyticsService.generateAnalysisForJournal.mockRejectedValue(
        notFoundError
      );
      const event = { ...mockJournalEvent, eventId: 'not-found-event' };

      // Act - Process event with journal not found error
      await controller.handleJournalEvent(event);

      // Reset mock for second attempt
      analyticsService.generateAnalysisForJournal.mockResolvedValue(undefined);

      // Try to process the same event again
      await controller.handleJournalEvent(event);

      // Assert - Service should only be called once (event was marked as processed)
      expect(analyticsService.generateAnalysisForJournal).toHaveBeenCalledTimes(
        1
      );
    });

    it('should not retry when user not found in journal', async () => {
      // Arrange
      const userNotFoundError = new Error('User not found for journal');
      analyticsService.generateAnalysisForJournal.mockRejectedValue(
        userNotFoundError
      );
      const logSpy = jest.spyOn(controller['logger'], 'log');

      // Act - Should NOT throw
      await controller.handleJournalEvent(mockJournalEvent);

      // Assert
      expect(logSpy).toHaveBeenCalledWith(
        expect.stringContaining('not found, ignoring')
      );
    });
  });

  describe('handleJournalEvent - Event Payload Validation', () => {
    it('should process event with all required fields', async () => {
      // Arrange
      analyticsService.generateAnalysisForJournal.mockResolvedValue(undefined);

      // Act
      await controller.handleJournalEvent(mockJournalEvent);

      // Assert
      expect(analyticsService.generateAnalysisForJournal).toHaveBeenCalledWith(
        mockJournalEvent.payload.userId,
        mockJournalEvent.payload.journalId
      );
    });

    it('should extract correct userId and journalId from payload', async () => {
      // Arrange
      analyticsService.generateAnalysisForJournal.mockResolvedValue(undefined);
      const customEvent = {
        ...mockJournalEvent,
        eventId: 'custom-event-999',
        payload: {
          userId: 'custom-user-111',
          journalId: 'custom-journal-222',
          title: 'Custom',
          createdAt: '2025-01-02T10:00:00Z',
        },
      };

      // Act
      await controller.handleJournalEvent(customEvent);

      // Assert
      expect(analyticsService.generateAnalysisForJournal).toHaveBeenCalledWith(
        'custom-user-111',
        'custom-journal-222'
      );
    });
  });

  describe('handleJournalEvent - Concurrency', () => {
    it('should handle multiple concurrent events', async () => {
      // Arrange
      analyticsService.generateAnalysisForJournal.mockResolvedValue(undefined);
      const event1 = { ...mockJournalEvent, eventId: 'concurrent-1' };
      const event2 = { ...mockJournalEvent, eventId: 'concurrent-2' };
      const event3 = { ...mockJournalEvent, eventId: 'concurrent-3' };

      // Act
      await Promise.all([
        controller.handleJournalEvent(event1),
        controller.handleJournalEvent(event2),
        controller.handleJournalEvent(event3),
      ]);

      // Assert
      expect(analyticsService.generateAnalysisForJournal).toHaveBeenCalledTimes(
        3
      );
    });

    it('should maintain idempotency with sequential duplicate events', async () => {
      // Arrange
      analyticsService.generateAnalysisForJournal.mockResolvedValue(undefined);

      // Act - Try to process same event multiple times sequentially (simulating Kafka retries)
      await controller.handleJournalEvent(mockJournalEvent);
      await controller.handleJournalEvent(mockJournalEvent);
      await controller.handleJournalEvent(mockJournalEvent);

      // Assert - Should only process once
      expect(analyticsService.generateAnalysisForJournal).toHaveBeenCalledTimes(
        1
      );
    });
  });
});
