import { Test, TestingModule } from '@nestjs/testing';
import { KafkaConsumerController } from './kafka-consumer.controller';
import { NotificationService } from '../notification/notification.service';

type MockedNotificationService = {
  handleAnalysisUpdated: jest.MockedFunction<any>;
};

describe('KafkaConsumerController', () => {
  let controller: KafkaConsumerController;
  let notificationService: MockedNotificationService;

  const mockEvent = {
    userId: 'user-123',
    analysisId: 'analysis-456',
    createdAt: '2025-01-15T10:00:00Z',
  };

  beforeEach(async () => {
    const mockNotificationService = {
      handleAnalysisUpdated: jest.fn() as jest.MockedFunction<any>,
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [KafkaConsumerController],
      providers: [
        {
          provide: NotificationService,
          useValue: mockNotificationService,
        },
      ],
    }).compile();

    // Suppress logger output during tests
    module.useLogger(false);

    controller = module.get<KafkaConsumerController>(KafkaConsumerController);
    notificationService = module.get(NotificationService) as MockedNotificationService;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('handleAnalysisUpdated - Message Format Parsing', () => {
    it('should handle string message format', async () => {
      // Arrange
      const message = JSON.stringify(mockEvent);

      // Act
      await controller.handleAnalysisUpdated(message);

      // Assert
      expect(notificationService.handleAnalysisUpdated).toHaveBeenCalledWith(mockEvent);
    });

    it('should handle object message format with value property (string)', async () => {
      // Arrange
      const message = {
        value: JSON.stringify(mockEvent),
        key: 'user-123',
        headers: {},
      };

      // Act
      await controller.handleAnalysisUpdated(message);

      // Assert
      expect(notificationService.handleAnalysisUpdated).toHaveBeenCalledWith(mockEvent);
    });

    it('should handle object message format with value property (Buffer)', async () => {
      // Arrange
      const message = {
        value: Buffer.from(JSON.stringify(mockEvent)),
        key: 'user-123',
        headers: {},
      };

      // Act
      await controller.handleAnalysisUpdated(message);

      // Assert
      expect(notificationService.handleAnalysisUpdated).toHaveBeenCalledWith(mockEvent);
    });

    it('should handle already parsed object format', async () => {
      // Arrange
      const message = mockEvent;

      // Act
      await controller.handleAnalysisUpdated(message);

      // Assert
      expect(notificationService.handleAnalysisUpdated).toHaveBeenCalledWith(mockEvent);
    });
  });

  describe('handleAnalysisUpdated - Error Handling', () => {
    it('should handle null message gracefully', async () => {
      // Arrange
      const errorSpy = jest.spyOn((controller as any).logger, 'error');

      // Act
      await controller.handleAnalysisUpdated(null);

      // Assert
      expect(errorSpy).toHaveBeenCalledWith('Message is null or undefined');
      expect(notificationService.handleAnalysisUpdated).not.toHaveBeenCalled();
    });

    it('should handle undefined message gracefully', async () => {
      // Arrange
      const errorSpy = jest.spyOn((controller as any).logger, 'error');

      // Act
      await controller.handleAnalysisUpdated(undefined);

      // Assert
      expect(errorSpy).toHaveBeenCalledWith('Message is null or undefined');
      expect(notificationService.handleAnalysisUpdated).not.toHaveBeenCalled();
    });

    it('should handle invalid JSON string', async () => {
      // Arrange
      const message = 'invalid json {';
      const errorSpy = jest.spyOn((controller as any).logger, 'error');

      // Act
      await controller.handleAnalysisUpdated(message);

      // Assert
      expect(errorSpy).toHaveBeenCalled();
      expect(notificationService.handleAnalysisUpdated).not.toHaveBeenCalled();
    });

    it('should log error when notification service fails', async () => {
      // Arrange
      const message = mockEvent;
      notificationService.handleAnalysisUpdated.mockRejectedValue(
        new Error('Database error')
      );
      const errorSpy = jest.spyOn((controller as any).logger, 'error');

      // Act
      await controller.handleAnalysisUpdated(message);

      // Assert
      expect(errorSpy).toHaveBeenCalledWith(
        'Error processing ANALYSIS_UPDATED event: Database error',
        expect.any(String)
      );
    });

    it('should handle unknown message format', async () => {
      // Arrange
      const message = 12345; // number, not a valid format
      const errorSpy = jest.spyOn((controller as any).logger, 'error');

      // Act
      await controller.handleAnalysisUpdated(message);

      // Assert
      expect(errorSpy).toHaveBeenCalledWith('Unknown message format: number');
      expect(notificationService.handleAnalysisUpdated).not.toHaveBeenCalled();
    });
  });

  describe('handleAnalysisUpdated - Logging', () => {
    it('should log received event', async () => {
      // Arrange
      const message = mockEvent;
      const logSpy = jest.spyOn((controller as any).logger, 'log');

      // Act
      await controller.handleAnalysisUpdated(message);

      // Assert
      expect(logSpy).toHaveBeenCalledWith('Received analysis.updated event from Kafka');
    });

    it('should log debug info when LOG_LEVEL=debug', async () => {
      // Arrange
      process.env.LOG_LEVEL = 'debug';
      const message = mockEvent;

      // Need to recreate controller to pick up env var
      const mockNotificationService = {
        handleAnalysisUpdated: jest.fn() as jest.MockedFunction<any>,
      };

      const module: TestingModule = await Test.createTestingModule({
        controllers: [KafkaConsumerController],
        providers: [
          {
            provide: NotificationService,
            useValue: mockNotificationService,
          },
        ],
      }).compile();
      module.useLogger(false);

      const debugController = module.get<KafkaConsumerController>(KafkaConsumerController);
      const debugSpy = jest.spyOn((debugController as any).logger, 'debug');

      // Act
      await debugController.handleAnalysisUpdated(message);

      // Assert
      expect(debugSpy).toHaveBeenCalled();

      // Cleanup
      delete process.env.LOG_LEVEL;
    });
  });

  describe('handleAnalysisUpdated - Event Validation', () => {
    it('should process event with all required fields', async () => {
      // Arrange
      const completeEvent = {
        userId: 'user-789',
        analysisId: 'analysis-999',
        createdAt: '2025-01-16T12:00:00Z',
      };

      // Act
      await controller.handleAnalysisUpdated(completeEvent);

      // Assert
      expect(notificationService.handleAnalysisUpdated).toHaveBeenCalledWith(completeEvent);
    });

    it('should pass through event object as-is to notification service', async () => {
      // Arrange
      const eventWithExtraFields = {
        ...mockEvent,
        extraField: 'should be ignored',
      };

      // Act
      await controller.handleAnalysisUpdated(eventWithExtraFields);

      // Assert
      expect(notificationService.handleAnalysisUpdated).toHaveBeenCalledWith(
        eventWithExtraFields
      );
    });
  });
});
