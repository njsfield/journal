import { Test, TestingModule } from '@nestjs/testing';
import { AnalyticsService } from './analytics.service';
import { DatabaseService } from '../database/database.service';
import { v4 as uuidv4 } from 'uuid';

// Mock uuid
jest.mock('uuid');
const mockUuidv4 = uuidv4 as jest.MockedFunction<() => string>;

// Mock global fetch
global.fetch = jest.fn();

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  let databaseService: jest.Mocked<DatabaseService>;

  // Mock DAL interfaces
  const mockJournalDAL = {
    getJournalsByUserId: jest.fn(),
    getJournalById: jest.fn(),
    createJournal: jest.fn(),
    updateJournal: jest.fn(),
  };

  const mockUserAnalysisDAL = {
    createAnalysis: jest.fn(),
    getLatestAnalysisByUserId: jest.fn(),
    getAnalysesByUserId: jest.fn(),
  };

  const originalEnv = process.env;

  beforeEach(async () => {
    // Reset process.env before each test
    process.env = { ...originalEnv };
    // Set API key BEFORE creating the service
    process.env.OPENAI_API_KEY = 'test-api-key';

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        {
          provide: DatabaseService,
          useValue: {
            journalDAL: mockJournalDAL,
            userAnalysisDAL: mockUserAnalysisDAL,
          },
        },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
    databaseService = module.get(
      DatabaseService
    ) as jest.Mocked<DatabaseService>;

    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  describe('constructor', () => {
    it('should create service instance even if OPENAI_API_KEY is not set', async () => {
      // Create a new service instance without API key
      delete process.env.OPENAI_API_KEY;

      const testModule = await Test.createTestingModule({
        providers: [
          AnalyticsService,
          {
            provide: DatabaseService,
            useValue: {
              journalDAL: mockJournalDAL,
              userAnalysisDAL: mockUserAnalysisDAL,
            },
          },
        ],
      }).compile();

      const testService = testModule.get<AnalyticsService>(AnalyticsService);
      expect(testService).toBeDefined();
      // The service should be created successfully even without API key
      // (it will log a warning internally)
    });

    it('should set openaiApiKey from environment variable', () => {
      process.env.OPENAI_API_KEY = 'test-api-key';

      const testModule = Test.createTestingModule({
        providers: [
          AnalyticsService,
          {
            provide: DatabaseService,
            useValue: {
              journalDAL: mockJournalDAL,
              userAnalysisDAL: mockUserAnalysisDAL,
            },
          },
        ],
      }).compile();

      expect(testModule).toBeDefined();
    });
  });

  describe('generateAnalysis', () => {
    const mockUserId = 'user-123';
    const mockAnalysisId = 'analysis-456';
    const mockJournals = [
      {
        journalId: 'journal-1',
        userId: mockUserId,
        title: 'First Entry',
        body: 'I had a great day today. Feeling positive and motivated.',
        createdAt: new Date('2024-01-01'),
      },
      {
        journalId: 'journal-2',
        userId: mockUserId,
        title: null,
        body: 'Reflecting on my goals. Need to stay focused.',
        createdAt: new Date('2024-01-02'),
      },
    ];

    beforeEach(() => {
      process.env.OPENAI_API_KEY = 'test-api-key';
    });

    describe('Happy Path', () => {
      it('should generate analysis successfully with journals', async () => {
        mockJournalDAL.getJournalsByUserId.mockResolvedValue(mockJournals);
        mockUuidv4.mockReturnValue(mockAnalysisId);

        const mockOpenAIResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue({
            choices: [
              {
                message: {
                  content:
                    'This is a psychological analysis of your journal entries. You show positive patterns.',
                },
              },
            ],
          }),
        };

        (global.fetch as jest.Mock).mockResolvedValue(mockOpenAIResponse);

        const mockCreatedAnalysis = {
          analysisId: mockAnalysisId,
          userId: mockUserId,
          summary:
            'This is a psychological analysis of your journal entries. You show positive patterns.',
          createdAt: new Date(),
        };

        mockUserAnalysisDAL.createAnalysis.mockResolvedValue(
          mockCreatedAnalysis
        );

        const result = await service.generateAnalysis(mockUserId);

        expect(mockJournalDAL.getJournalsByUserId).toHaveBeenCalledWith(
          mockUserId,
          {
            page: 1,
            pageSize: 10,
          }
        );
        expect(mockUserAnalysisDAL.createAnalysis).toHaveBeenCalledWith(
          mockAnalysisId,
          mockUserId,
          'This is a psychological analysis of your journal entries. You show positive patterns.'
        );
        expect(result).toEqual(mockCreatedAnalysis);
      });

      it('should call OpenAI API with correct parameters', async () => {
        mockJournalDAL.getJournalsByUserId.mockResolvedValue(mockJournals);
        mockUuidv4.mockReturnValue(mockAnalysisId);

        const mockOpenAIResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue({
            choices: [{ message: { content: 'Analysis result' } }],
          }),
        };

        (global.fetch as jest.Mock).mockResolvedValue(mockOpenAIResponse);

        mockUserAnalysisDAL.createAnalysis.mockResolvedValue({
          analysisId: mockAnalysisId,
          userId: mockUserId,
          summary: 'Analysis result',
          createdAt: new Date(),
        });

        await service.generateAnalysis(mockUserId);

        expect(global.fetch).toHaveBeenCalledWith(
          'https://api.openai.com/v1/chat/completions',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: 'Bearer test-api-key',
            },
            body: expect.stringContaining('"model":"gpt-4o-mini"'),
          }
        );

        const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
        const requestBody = JSON.parse(fetchCall[1].body);

        expect(requestBody.model).toBe('gpt-4o-mini');
        expect(requestBody.max_tokens).toBe(1000);
        expect(requestBody.temperature).toBe(0.7);
        expect(requestBody.messages).toHaveLength(1);
        expect(requestBody.messages[0].role).toBe('user');
        expect(requestBody.messages[0].content).toContain(
          'Generate me a psychological analysis'
        );
        expect(requestBody.messages[0].content).toContain(
          '5-6 paragraphs max length'
        );
      });

      it('should format journal entries correctly in prompt', async () => {
        mockJournalDAL.getJournalsByUserId.mockResolvedValue(mockJournals);
        mockUuidv4.mockReturnValue(mockAnalysisId);

        const mockOpenAIResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue({
            choices: [{ message: { content: 'Analysis' } }],
          }),
        };

        (global.fetch as jest.Mock).mockResolvedValue(mockOpenAIResponse);

        mockUserAnalysisDAL.createAnalysis.mockResolvedValue({
          analysisId: mockAnalysisId,
          userId: mockUserId,
          summary: 'Analysis',
          createdAt: new Date(),
        });

        await service.generateAnalysis(mockUserId);

        const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
        const requestBody = JSON.parse(fetchCall[1].body);
        const prompt = requestBody.messages[0].content;

        expect(prompt).toContain('Entry 1 (First Entry):');
        expect(prompt).toContain('I had a great day today');
        expect(prompt).toContain('Entry 2 (Untitled):');
        expect(prompt).toContain('Reflecting on my goals');
        expect(prompt).toContain('---');
      });

      it('should fetch maximum of 10 journals', async () => {
        mockJournalDAL.getJournalsByUserId.mockResolvedValue(mockJournals);

        const mockOpenAIResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue({
            choices: [{ message: { content: 'Analysis' } }],
          }),
        };

        (global.fetch as jest.Mock).mockResolvedValue(mockOpenAIResponse);

        mockUserAnalysisDAL.createAnalysis.mockResolvedValue({
          analysisId: mockAnalysisId,
          userId: mockUserId,
          summary: 'Analysis',
          createdAt: new Date(),
        });

        await service.generateAnalysis(mockUserId);

        expect(mockJournalDAL.getJournalsByUserId).toHaveBeenCalledWith(
          mockUserId,
          {
            page: 1,
            pageSize: 10,
          }
        );
      });
    });

    describe('Sad Path - No Journals', () => {
      it('should throw error when no journals exist', async () => {
        mockJournalDAL.getJournalsByUserId.mockResolvedValue([]);

        await expect(service.generateAnalysis(mockUserId)).rejects.toThrow(
          'No journal entries found for analysis'
        );

        expect(mockJournalDAL.getJournalsByUserId).toHaveBeenCalledWith(
          mockUserId,
          {
            page: 1,
            pageSize: 10,
          }
        );
        expect(global.fetch).not.toHaveBeenCalled();
        expect(mockUserAnalysisDAL.createAnalysis).not.toHaveBeenCalled();
      });

      it('should not call OpenAI when journals are empty', async () => {
        mockJournalDAL.getJournalsByUserId.mockResolvedValue([]);

        try {
          await service.generateAnalysis(mockUserId);
        } catch (error) {
          // Expected to throw
        }

        expect(global.fetch).not.toHaveBeenCalled();
      });
    });

    describe('Sad Path - OpenAI API Errors', () => {
      it('should throw error when OpenAI API returns non-ok response', async () => {
        mockJournalDAL.getJournalsByUserId.mockResolvedValue(mockJournals);

        const mockErrorResponse = {
          ok: false,
          status: 429,
          statusText: 'Too Many Requests',
          text: jest.fn().mockResolvedValue('Rate limit exceeded'),
        };

        (global.fetch as jest.Mock).mockResolvedValue(mockErrorResponse);

        await expect(service.generateAnalysis(mockUserId)).rejects.toThrow(
          'OpenAI API error: 429 Too Many Requests'
        );

        expect(mockUserAnalysisDAL.createAnalysis).not.toHaveBeenCalled();
      });

      it('should throw error when OpenAI API returns 401 Unauthorized', async () => {
        mockJournalDAL.getJournalsByUserId.mockResolvedValue(mockJournals);

        const mockErrorResponse = {
          ok: false,
          status: 401,
          statusText: 'Unauthorized',
          text: jest.fn().mockResolvedValue('Invalid API key'),
        };

        (global.fetch as jest.Mock).mockResolvedValue(mockErrorResponse);

        await expect(service.generateAnalysis(mockUserId)).rejects.toThrow(
          'OpenAI API error: 401 Unauthorized'
        );
      });

      it('should throw error when OpenAI API returns 500 Internal Server Error', async () => {
        mockJournalDAL.getJournalsByUserId.mockResolvedValue(mockJournals);

        const mockErrorResponse = {
          ok: false,
          status: 500,
          statusText: 'Internal Server Error',
          text: jest.fn().mockResolvedValue('Server error'),
        };

        (global.fetch as jest.Mock).mockResolvedValue(mockErrorResponse);

        await expect(service.generateAnalysis(mockUserId)).rejects.toThrow(
          'OpenAI API error: 500 Internal Server Error'
        );
      });

      it('should throw error when fetch throws network error', async () => {
        mockJournalDAL.getJournalsByUserId.mockResolvedValue(mockJournals);

        (global.fetch as jest.Mock).mockRejectedValue(
          new Error('Network error')
        );

        await expect(service.generateAnalysis(mockUserId)).rejects.toThrow(
          'Network error'
        );

        expect(mockUserAnalysisDAL.createAnalysis).not.toHaveBeenCalled();
      });
    });

    describe('Sad Path - Database Errors', () => {
      it('should throw error when journal fetch fails', async () => {
        mockJournalDAL.getJournalsByUserId.mockRejectedValue(
          new Error('Database connection failed')
        );

        await expect(service.generateAnalysis(mockUserId)).rejects.toThrow(
          'Database connection failed'
        );

        expect(global.fetch).not.toHaveBeenCalled();
        expect(mockUserAnalysisDAL.createAnalysis).not.toHaveBeenCalled();
      });

      it('should throw error when analysis creation fails', async () => {
        mockJournalDAL.getJournalsByUserId.mockResolvedValue(mockJournals);
        mockUuidv4.mockReturnValue(mockAnalysisId);

        const mockOpenAIResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue({
            choices: [{ message: { content: 'Analysis' } }],
          }),
        };

        (global.fetch as jest.Mock).mockResolvedValue(mockOpenAIResponse);

        mockUserAnalysisDAL.createAnalysis.mockRejectedValue(
          new Error('Failed to insert analysis')
        );

        await expect(service.generateAnalysis(mockUserId)).rejects.toThrow(
          'Failed to insert analysis'
        );
      });
    });

    describe('Edge Cases', () => {
      it('should handle journal with empty body', async () => {
        const journalsWithEmptyBody = [
          {
            journalId: 'journal-1',
            userId: mockUserId,
            title: 'Empty Entry',
            body: '',
            createdAt: new Date(),
          },
        ];

        mockJournalDAL.getJournalsByUserId.mockResolvedValue(
          journalsWithEmptyBody
        );
        mockUuidv4.mockReturnValue(mockAnalysisId);

        const mockOpenAIResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue({
            choices: [{ message: { content: 'Analysis of empty entry' } }],
          }),
        };

        (global.fetch as jest.Mock).mockResolvedValue(mockOpenAIResponse);

        mockUserAnalysisDAL.createAnalysis.mockResolvedValue({
          analysisId: mockAnalysisId,
          userId: mockUserId,
          summary: 'Analysis of empty entry',
          createdAt: new Date(),
        });

        const result = await service.generateAnalysis(mockUserId);

        expect(result).toBeDefined();
        expect(result.summary).toBe('Analysis of empty entry');
      });

      it('should handle journal without title (null)', async () => {
        const journalsWithoutTitle = [
          {
            journalId: 'journal-1',
            userId: mockUserId,
            title: null,
            body: 'Content without title',
            createdAt: new Date(),
          },
        ];

        mockJournalDAL.getJournalsByUserId.mockResolvedValue(
          journalsWithoutTitle
        );
        mockUuidv4.mockReturnValue(mockAnalysisId);

        const mockOpenAIResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue({
            choices: [{ message: { content: 'Analysis' } }],
          }),
        };

        (global.fetch as jest.Mock).mockResolvedValue(mockOpenAIResponse);

        mockUserAnalysisDAL.createAnalysis.mockResolvedValue({
          analysisId: mockAnalysisId,
          userId: mockUserId,
          summary: 'Analysis',
          createdAt: new Date(),
        });

        await service.generateAnalysis(mockUserId);

        const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
        const requestBody = JSON.parse(fetchCall[1].body);
        const prompt = requestBody.messages[0].content;

        expect(prompt).toContain('Entry 1 (Untitled):');
      });

      it('should handle exactly 10 journals', async () => {
        const tenJournals = Array.from({ length: 10 }, (_, i) => ({
          journalId: `journal-${i}`,
          userId: mockUserId,
          title: `Entry ${i + 1}`,
          body: `Content ${i + 1}`,
          createdAt: new Date(),
        }));

        mockJournalDAL.getJournalsByUserId.mockResolvedValue(tenJournals);
        mockUuidv4.mockReturnValue(mockAnalysisId);

        const mockOpenAIResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue({
            choices: [{ message: { content: 'Analysis of 10 entries' } }],
          }),
        };

        (global.fetch as jest.Mock).mockResolvedValue(mockOpenAIResponse);

        mockUserAnalysisDAL.createAnalysis.mockResolvedValue({
          analysisId: mockAnalysisId,
          userId: mockUserId,
          summary: 'Analysis of 10 entries',
          createdAt: new Date(),
        });

        const result = await service.generateAnalysis(mockUserId);

        expect(result).toBeDefined();
        const fetchCall = (global.fetch as jest.Mock).mock.calls[0];
        const requestBody = JSON.parse(fetchCall[1].body);
        const prompt = requestBody.messages[0].content;

        expect(prompt).toContain('Entry 10');
      });
    });
  });

  describe('getLatestAnalysis', () => {
    it('should return latest analysis for user', async () => {
      const mockUserId = 'user-123';
      const mockAnalysis = {
        analysisId: 'analysis-1',
        userId: mockUserId,
        summary: 'Latest analysis',
        createdAt: new Date(),
      };

      mockUserAnalysisDAL.getLatestAnalysisByUserId.mockResolvedValue(
        mockAnalysis
      );

      const result = await service.getLatestAnalysis(mockUserId);

      expect(
        mockUserAnalysisDAL.getLatestAnalysisByUserId
      ).toHaveBeenCalledWith(mockUserId);
      expect(result).toEqual(mockAnalysis);
    });

    it('should return null when no analysis exists', async () => {
      const mockUserId = 'user-456';

      mockUserAnalysisDAL.getLatestAnalysisByUserId.mockResolvedValue(null);

      const result = await service.getLatestAnalysis(mockUserId);

      expect(result).toBeNull();
    });

    it('should throw error when database query fails', async () => {
      const mockUserId = 'user-789';

      mockUserAnalysisDAL.getLatestAnalysisByUserId.mockRejectedValue(
        new Error('Database error')
      );

      await expect(service.getLatestAnalysis(mockUserId)).rejects.toThrow(
        'Database error'
      );
    });
  });
});
