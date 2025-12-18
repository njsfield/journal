import { Test, TestingModule } from '@nestjs/testing';
import { Logger } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { DatabaseService } from '../database/database.service';
import { NotificationGateway } from '../gateway/notification.gateway';

type MockedDatabaseService = {
  userPreferenceDAL: {
    getPreference: jest.MockedFunction<any>;
    createPreference: jest.MockedFunction<any>;
  };
  userNotificationDAL: {
    createNotification: jest.MockedFunction<any>;
  };
};

type MockedNotificationGateway = {
  emitToUser: jest.MockedFunction<any>;
};

describe('NotificationService', () => {
  let service: NotificationService;
  let databaseService: MockedDatabaseService;
  let notificationGateway: MockedNotificationGateway;

  const mockEvent = {
    userId: 'user-123',
    analysisId: 'analysis-456',
    createdAt: '2025-01-15T10:00:00Z',
  };

  beforeEach(async () => {
    const mockDatabaseService = {
      userPreferenceDAL: {
        getPreference: jest.fn() as jest.MockedFunction<any>,
        createPreference: jest.fn() as jest.MockedFunction<any>,
      },
      userNotificationDAL: {
        createNotification: jest.fn() as jest.MockedFunction<any>,
      },
    };

    const mockGateway = {
      emitToUser: jest.fn() as jest.MockedFunction<any>,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationService,
        {
          provide: DatabaseService,
          useValue: mockDatabaseService,
        },
        {
          provide: NotificationGateway,
          useValue: mockGateway,
        },
      ],
    }).compile();

    // Suppress logger output during tests
    module.useLogger(false);

    service = module.get<NotificationService>(NotificationService);
    databaseService = module.get(DatabaseService) as MockedDatabaseService;
    notificationGateway = module.get(NotificationGateway) as MockedNotificationGateway;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('handleAnalysisUpdated - Happy Path', () => {
    it('should create notification and emit event when user has web-app preference', async () => {
      // Arrange
      databaseService.userPreferenceDAL.getPreference.mockResolvedValue('web-app-notification');
      databaseService.userNotificationDAL.createNotification.mockResolvedValue(undefined);

      // Act
      await service.handleAnalysisUpdated(mockEvent);

      // Assert
      expect(databaseService.userPreferenceDAL.getPreference).toHaveBeenCalledWith('user-123');
      expect(databaseService.userNotificationDAL.createNotification).toHaveBeenCalledWith(
        expect.stringContaining('notif-'),
        'user-123',
        'analysis-456'
      );
      expect(notificationGateway.emitToUser).toHaveBeenCalledWith(
        'user-123',
        'analysis.updated',
        expect.objectContaining({
          message: 'Your analysis has been updated',
          analysisId: 'analysis-456',
          notificationId: expect.stringContaining('notif-'),
          createdAt: '2025-01-15T10:00:00Z',
        })
      );
    });

    it('should create default preference if none exists', async () => {
      // Arrange
      databaseService.userPreferenceDAL.getPreference.mockResolvedValue(null);
      databaseService.userPreferenceDAL.createPreference.mockResolvedValue(undefined);
      databaseService.userNotificationDAL.createNotification.mockResolvedValue(undefined);

      // Act
      await service.handleAnalysisUpdated(mockEvent);

      // Assert
      expect(databaseService.userPreferenceDAL.getPreference).toHaveBeenCalledWith('user-123');
      expect(databaseService.userPreferenceDAL.createPreference).toHaveBeenCalledWith(
        'user-123',
        'web-app-notification'
      );
      expect(databaseService.userNotificationDAL.createNotification).toHaveBeenCalled();
      expect(notificationGateway.emitToUser).toHaveBeenCalled();
    });

    it('should generate unique notification IDs', async () => {
      // Arrange
      databaseService.userPreferenceDAL.getPreference.mockResolvedValue('web-app-notification');
      databaseService.userNotificationDAL.createNotification.mockResolvedValue(undefined);

      // Act
      await service.handleAnalysisUpdated(mockEvent);
      await service.handleAnalysisUpdated({ ...mockEvent, analysisId: 'analysis-789' });

      // Assert
      const firstCall = databaseService.userNotificationDAL.createNotification.mock.calls[0];
      const secondCall = databaseService.userNotificationDAL.createNotification.mock.calls[1];
      expect(firstCall[0]).not.toBe(secondCall[0]); // Different notification IDs
    });
  });

  describe('handleAnalysisUpdated - Preference Handling', () => {
    it('should skip notification when user has email preference', async () => {
      // Arrange
      databaseService.userPreferenceDAL.getPreference.mockResolvedValue('email');

      // Act
      await service.handleAnalysisUpdated(mockEvent);

      // Assert
      expect(databaseService.userPreferenceDAL.getPreference).toHaveBeenCalledWith('user-123');
      expect(databaseService.userNotificationDAL.createNotification).not.toHaveBeenCalled();
      expect(notificationGateway.emitToUser).not.toHaveBeenCalled();
    });

    it('should skip notification when user has disabled notifications', async () => {
      // Arrange
      databaseService.userPreferenceDAL.getPreference.mockResolvedValue('none');

      // Act
      await service.handleAnalysisUpdated(mockEvent);

      // Assert
      expect(databaseService.userNotificationDAL.createNotification).not.toHaveBeenCalled();
      expect(notificationGateway.emitToUser).not.toHaveBeenCalled();
    });
  });

  describe('handleAnalysisUpdated - Error Paths', () => {
    it('should throw error when database fails to get preference', async () => {
      // Arrange
      databaseService.userPreferenceDAL.getPreference.mockRejectedValue(
        new Error('Database connection failed')
      );

      // Act & Assert
      await expect(service.handleAnalysisUpdated(mockEvent)).rejects.toThrow(
        'Database connection failed'
      );
      expect(notificationGateway.emitToUser).not.toHaveBeenCalled();
    });

    it('should throw error when database fails to create notification', async () => {
      // Arrange
      databaseService.userPreferenceDAL.getPreference.mockResolvedValue('web-app-notification');
      databaseService.userNotificationDAL.createNotification.mockRejectedValue(
        new Error('Failed to insert notification')
      );

      // Act & Assert
      await expect(service.handleAnalysisUpdated(mockEvent)).rejects.toThrow(
        'Failed to insert notification'
      );
      expect(notificationGateway.emitToUser).not.toHaveBeenCalled();
    });

    it('should throw error when database fails to create default preference', async () => {
      // Arrange
      databaseService.userPreferenceDAL.getPreference.mockResolvedValue(null);
      databaseService.userPreferenceDAL.createPreference.mockRejectedValue(
        new Error('Failed to create preference')
      );

      // Act & Assert
      await expect(service.handleAnalysisUpdated(mockEvent)).rejects.toThrow(
        'Failed to create preference'
      );
      expect(notificationGateway.emitToUser).not.toHaveBeenCalled();
    });
  });

  describe('handleAnalysisUpdated - Payload Validation', () => {
    it('should include all required fields in emitted payload', async () => {
      // Arrange
      databaseService.userPreferenceDAL.getPreference.mockResolvedValue('web-app-notification');
      databaseService.userNotificationDAL.createNotification.mockResolvedValue(undefined);

      // Act
      await service.handleAnalysisUpdated(mockEvent);

      // Assert
      const emitCall = notificationGateway.emitToUser.mock.calls[0];
      const payload = emitCall[2];
      expect(payload).toHaveProperty('message');
      expect(payload).toHaveProperty('analysisId');
      expect(payload).toHaveProperty('notificationId');
      expect(payload).toHaveProperty('createdAt');
      expect(payload.message).toBe('Your analysis has been updated');
      expect(payload.analysisId).toBe('analysis-456');
      expect(payload.createdAt).toBe('2025-01-15T10:00:00Z');
    });
  });
});
