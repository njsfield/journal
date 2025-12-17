import { Test, TestingModule } from '@nestjs/testing';
import { AnalyticsService } from './analytics.service';
import { DatabaseService } from '../database/database.service';

// Create a type for the mocked DatabaseService
type MockedDatabaseService = {
  journalDAL: {
    getJournalById: jest.MockedFunction<any>;
  };
  userAnalysisDAL: {
    getLatestAnalysisByUserId: jest.MockedFunction<any>;
    createAnalysis: jest.MockedFunction<any>;
  };
};

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  let databaseService: MockedDatabaseService;

  const mockJournal = {
    journalId: 'journal-123',
    userId: 'user-123',
    title: 'Test Journal',
    body: 'This is a test journal entry about my day.',
    createdAt: new Date('2025-01-01'),
  };

  const mockPreviousAnalysis = {
    analysisId: 'analysis-456',
    userId: 'user-123',
    summary: 'Previous analysis summary showing patterns of growth.',
    createdAt: new Date('2024-12-31'),
  };

  beforeEach(async () => {
    // Mock environment variable BEFORE creating the service
    process.env.OPENAI_API_KEY = 'test-api-key';

    // Create mock database service with properly typed Jest mocks
    const mockDatabaseService = {
      journalDAL: {
        getJournalById: jest.fn() as jest.MockedFunction<any>,
      },
      userAnalysisDAL: {
        getLatestAnalysisByUserId: jest.fn() as jest.MockedFunction<any>,
        createAnalysis: jest.fn() as jest.MockedFunction<any>,
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        {
          provide: DatabaseService,
          useValue: mockDatabaseService,
        },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
    databaseService = module.get(DatabaseService) as MockedDatabaseService;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('generateAnalysisForJournal - Happy Path', () => {
    it('should generate analysis for journal with previous analysis', async () => {
      // Arrange
      databaseService.journalDAL.getJournalById.mockResolvedValue(mockJournal);
      databaseService.userAnalysisDAL.getLatestAnalysisByUserId.mockResolvedValue(
        mockPreviousAnalysis
      );
      databaseService.userAnalysisDAL.createAnalysis.mockResolvedValue({
        analysisId: 'new-analysis-789',
        userId: 'user-123',
        summary: 'New updated analysis',
        createdAt: new Date(),
      });

      // Mock fetch for OpenAI API
      global.fetch = jest.fn(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              choices: [
                {
                  message: {
                    content: 'New psychological analysis based on recent entry.',
                  },
                },
              ],
            }),
        })
      ) as jest.Mock;

      // Act
      await service.generateAnalysisForJournal('user-123', 'journal-123');

      // Assert
      expect(databaseService.journalDAL.getJournalById).toHaveBeenCalledWith('journal-123');
      expect(databaseService.userAnalysisDAL.getLatestAnalysisByUserId).toHaveBeenCalledWith(
        'user-123'
      );
      expect(databaseService.userAnalysisDAL.createAnalysis).toHaveBeenCalledWith(
        expect.any(String),
        'user-123',
        'New psychological analysis based on recent entry.'
      );
      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.openai.com/v1/chat/completions',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            Authorization: 'Bearer test-api-key',
          }),
        })
      );
    });

    it('should generate analysis for first journal entry (no previous analysis)', async () => {
      // Arrange
      databaseService.journalDAL.getJournalById.mockResolvedValue(mockJournal);
      databaseService.userAnalysisDAL.getLatestAnalysisByUserId.mockResolvedValue(null);
      databaseService.userAnalysisDAL.createAnalysis.mockResolvedValue({
        analysisId: 'first-analysis-999',
        userId: 'user-123',
        summary: 'First analysis',
        createdAt: new Date(),
      });

      global.fetch = jest.fn(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              choices: [
                {
                  message: {
                    content: 'First psychological analysis for this user.',
                  },
                },
              ],
            }),
        })
      ) as jest.Mock;

      // Act
      await service.generateAnalysisForJournal('user-123', 'journal-123');

      // Assert
      expect(databaseService.userAnalysisDAL.getLatestAnalysisByUserId).toHaveBeenCalled();
      expect(databaseService.userAnalysisDAL.createAnalysis).toHaveBeenCalled();

      // Verify the prompt includes "No previous analysis available"
      const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);
      expect(requestBody.messages[0].content).toContain('No previous analysis available');
    });

    it('should use correct OpenAI model and parameters', async () => {
      // Arrange
      databaseService.journalDAL.getJournalById.mockResolvedValue(mockJournal);
      databaseService.userAnalysisDAL.getLatestAnalysisByUserId.mockResolvedValue(null);
      databaseService.userAnalysisDAL.createAnalysis.mockResolvedValue({
        analysisId: 'test-analysis',
        userId: 'user-123',
        summary: 'Test',
        createdAt: new Date(),
      });

      global.fetch = jest.fn(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              choices: [{ message: { content: 'Analysis' } }],
            }),
        })
      ) as jest.Mock;

      // Act
      await service.generateAnalysisForJournal('user-123', 'journal-123');

      // Assert
      const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);
      expect(requestBody.model).toBe('gpt-4o-mini');
      expect(requestBody.max_tokens).toBe(800);
      expect(requestBody.temperature).toBe(0.7);
    });
  });

  describe('generateAnalysisForJournal - Error Paths', () => {
    it('should throw error when journal not found', async () => {
      // Arrange
      databaseService.journalDAL.getJournalById.mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.generateAnalysisForJournal('user-123', 'non-existent-journal')
      ).rejects.toThrow('Journal non-existent-journal not found');

      expect(databaseService.userAnalysisDAL.createAnalysis).not.toHaveBeenCalled();
    });

    it('should throw error when journal belongs to different user', async () => {
      // Arrange
      const wrongUserJournal = { ...mockJournal, userId: 'different-user' };
      databaseService.journalDAL.getJournalById.mockResolvedValue(wrongUserJournal);

      // Act & Assert
      await expect(
        service.generateAnalysisForJournal('user-123', 'journal-123')
      ).rejects.toThrow('Journal journal-123 does not belong to user user-123');

      expect(databaseService.userAnalysisDAL.createAnalysis).not.toHaveBeenCalled();
    });

    it('should throw error when OpenAI API fails', async () => {
      // Arrange
      databaseService.journalDAL.getJournalById.mockResolvedValue(mockJournal);
      databaseService.userAnalysisDAL.getLatestAnalysisByUserId.mockResolvedValue(null);

      global.fetch = jest.fn(() =>
        Promise.resolve({
          ok: false,
          status: 500,
          statusText: 'Internal Server Error',
          text: () => Promise.resolve('OpenAI service unavailable'),
        })
      ) as jest.Mock;

      // Act & Assert
      await expect(
        service.generateAnalysisForJournal('user-123', 'journal-123')
      ).rejects.toThrow('OpenAI API error: 500 Internal Server Error');

      expect(databaseService.userAnalysisDAL.createAnalysis).not.toHaveBeenCalled();
    });

    it('should throw error when OpenAI rate limit exceeded', async () => {
      // Arrange
      databaseService.journalDAL.getJournalById.mockResolvedValue(mockJournal);
      databaseService.userAnalysisDAL.getLatestAnalysisByUserId.mockResolvedValue(null);

      global.fetch = jest.fn(() =>
        Promise.resolve({
          ok: false,
          status: 429,
          statusText: 'Too Many Requests',
          text: () => Promise.resolve('Rate limit exceeded'),
        })
      ) as jest.Mock;

      // Act & Assert
      await expect(
        service.generateAnalysisForJournal('user-123', 'journal-123')
      ).rejects.toThrow('OpenAI API error: 429 Too Many Requests');
    });

    it('should throw error when database fails to create analysis', async () => {
      // Arrange
      databaseService.journalDAL.getJournalById.mockResolvedValue(mockJournal);
      databaseService.userAnalysisDAL.getLatestAnalysisByUserId.mockResolvedValue(null);
      databaseService.userAnalysisDAL.createAnalysis.mockRejectedValue(
        new Error('Database connection failed')
      );

      global.fetch = jest.fn(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              choices: [{ message: { content: 'Analysis' } }],
            }),
        })
      ) as jest.Mock;

      // Act & Assert
      await expect(
        service.generateAnalysisForJournal('user-123', 'journal-123')
      ).rejects.toThrow('Database connection failed');
    });
  });

  describe('generateAnalysisForJournal - Prompt Construction', () => {
    it('should include journal title and body in prompt', async () => {
      // Arrange
      databaseService.journalDAL.getJournalById.mockResolvedValue(mockJournal);
      databaseService.userAnalysisDAL.getLatestAnalysisByUserId.mockResolvedValue(null);
      databaseService.userAnalysisDAL.createAnalysis.mockResolvedValue({
        analysisId: 'test',
        userId: 'user-123',
        summary: 'Test',
        createdAt: new Date(),
      });

      global.fetch = jest.fn(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              choices: [{ message: { content: 'Analysis' } }],
            }),
        })
      ) as jest.Mock;

      // Act
      await service.generateAnalysisForJournal('user-123', 'journal-123');

      // Assert
      const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);
      const prompt = requestBody.messages[0].content;
      expect(prompt).toContain('Test Journal');
      expect(prompt).toContain('This is a test journal entry about my day.');
    });

    it('should include previous analysis in prompt when available', async () => {
      // Arrange
      databaseService.journalDAL.getJournalById.mockResolvedValue(mockJournal);
      databaseService.userAnalysisDAL.getLatestAnalysisByUserId.mockResolvedValue(
        mockPreviousAnalysis
      );
      databaseService.userAnalysisDAL.createAnalysis.mockResolvedValue({
        analysisId: 'test',
        userId: 'user-123',
        summary: 'Test',
        createdAt: new Date(),
      });

      global.fetch = jest.fn(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              choices: [{ message: { content: 'Analysis' } }],
            }),
        })
      ) as jest.Mock;

      // Act
      await service.generateAnalysisForJournal('user-123', 'journal-123');

      // Assert
      const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);
      const prompt = requestBody.messages[0].content;
      expect(prompt).toContain('Previous analysis summary showing patterns of growth.');
    });
  });
});
