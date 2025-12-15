import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { JournalController } from './journal.controller';
import { JournalService } from './journal.service';
import { CreateJournalDto } from './dto/create-journal.dto';
import { UpdateJournalDto } from './dto/update-journal.dto';
import { PaginatedJournalsDto } from './dto/paginated-journals.dto';
import { JournalSummaryDto } from './dto/journal-summary.dto';
import { Journal } from '@journal/data-access-postgres';

describe('JournalController', () => {
  let controller: JournalController;
  let journalService: jest.Mocked<JournalService>;

  const mockJournalService = {
    createJournal: jest.fn(),
    getJournalsByUserId: jest.fn(),
    getJournalById: jest.fn(),
    updateJournal: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [JournalController],
      providers: [
        {
          provide: JournalService,
          useValue: mockJournalService,
        },
      ],
    }).compile();

    controller = module.get<JournalController>(JournalController);
    journalService = module.get(JournalService) as jest.Mocked<JournalService>;

    jest.clearAllMocks();
  });

  describe('createJournal', () => {
    it('should create a journal with title and body', async () => {
      const userId = 'user-123';
      const createJournalDto: CreateJournalDto = {
        title: 'My First Journal',
        body: 'This is the journal body content.',
      };

      const mockJournal: Journal = {
        journalId: 'journal-123',
        userId,
        title: createJournalDto.title,
        body: createJournalDto.body,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockJournalService.createJournal.mockResolvedValue(mockJournal);

      const mockRequest = {
        user: { userId },
      } as Request & { user: { userId: string } };

      const result = await controller.createJournal(
        mockRequest,
        createJournalDto
      );

      expect(journalService.createJournal).toHaveBeenCalledWith(
        userId,
        createJournalDto
      );
      expect(journalService.createJournal).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockJournal);
    });

    it('should create a journal without title (only body)', async () => {
      const userId = 'user-456';
      const createJournalDto: CreateJournalDto = {
        body: 'This is a journal entry without a title.',
      };

      const mockJournal: Journal = {
        journalId: 'journal-456',
        userId,
        title: undefined,
        body: createJournalDto.body,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockJournalService.createJournal.mockResolvedValue(mockJournal);

      const mockRequest = {
        user: { userId },
      } as Request & { user: { userId: string } };

      const result = await controller.createJournal(
        mockRequest,
        createJournalDto
      );

      expect(journalService.createJournal).toHaveBeenCalledWith(
        userId,
        createJournalDto
      );
      expect(result).toEqual(mockJournal);
      expect(result.title).toBeUndefined();
    });

    it('should extract userId from request.user', async () => {
      const userId = 'user-789';
      const createJournalDto: CreateJournalDto = {
        title: 'Test Journal',
        body: 'Test body',
      };

      const mockJournal: Journal = {
        journalId: 'journal-789',
        userId,
        title: createJournalDto.title,
        body: createJournalDto.body,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockJournalService.createJournal.mockResolvedValue(mockJournal);

      const mockRequest = {
        user: { userId },
      } as Request & { user: { userId: string } };

      await controller.createJournal(mockRequest, createJournalDto);

      expect(journalService.createJournal).toHaveBeenCalledWith(
        userId,
        expect.any(Object)
      );
    });

    it('should handle journal creation with maximum title length', async () => {
      const userId = 'user-maxlen';
      const maxLengthTitle = 'a'.repeat(50);
      const createJournalDto: CreateJournalDto = {
        title: maxLengthTitle,
        body: 'Body content',
      };

      const mockJournal: Journal = {
        journalId: 'journal-maxlen',
        userId,
        title: maxLengthTitle,
        body: createJournalDto.body,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockJournalService.createJournal.mockResolvedValue(mockJournal);

      const mockRequest = {
        user: { userId },
      } as Request & { user: { userId: string } };

      const result = await controller.createJournal(
        mockRequest,
        createJournalDto
      );

      expect(result.title).toHaveLength(50);
      expect(journalService.createJournal).toHaveBeenCalledWith(
        userId,
        createJournalDto
      );
    });
  });

  describe('getJournals', () => {
    it('should return paginated journals with default pagination', async () => {
      const userId = 'user-123';
      const mockJournalSummaries = [
        new JournalSummaryDto(
          'journal-1',
          'Body content 1',
          new Date(),
          'Title 1'
        ),
        new JournalSummaryDto('journal-2', 'Body content 2', new Date()),
      ];

      const mockPaginatedResponse = new PaginatedJournalsDto(
        mockJournalSummaries,
        1,
        10,
        2
      );

      mockJournalService.getJournalsByUserId.mockResolvedValue(
        mockPaginatedResponse
      );

      const mockRequest = {
        user: { userId },
      } as Request & { user: { userId: string } };

      const result = await controller.getJournals(mockRequest);

      expect(journalService.getJournalsByUserId).toHaveBeenCalledWith(
        userId,
        1,
        10
      );
      expect(result).toEqual(mockPaginatedResponse);
    });

    it('should return paginated journals with custom pagination', async () => {
      const userId = 'user-456';
      const mockJournalSummaries = [
        new JournalSummaryDto('journal-1', 'Body content', new Date()),
      ];

      const mockPaginatedResponse = new PaginatedJournalsDto(
        mockJournalSummaries,
        2,
        5,
        10
      );

      mockJournalService.getJournalsByUserId.mockResolvedValue(
        mockPaginatedResponse
      );

      const mockRequest = {
        user: { userId },
      } as Request & { user: { userId: string } };

      const result = await controller.getJournals(mockRequest, '2', '5');

      expect(journalService.getJournalsByUserId).toHaveBeenCalledWith(
        userId,
        2,
        5
      );
      expect(result).toEqual(mockPaginatedResponse);
    });

    it('should handle empty journal list', async () => {
      const userId = 'user-empty';
      const mockPaginatedResponse = new PaginatedJournalsDto([], 1, 10, 0);

      mockJournalService.getJournalsByUserId.mockResolvedValue(
        mockPaginatedResponse
      );

      const mockRequest = {
        user: { userId },
      } as Request & { user: { userId: string } };

      const result = await controller.getJournals(mockRequest);

      expect(result.journals).toHaveLength(0);
      expect(result.total).toBe(0);
    });
  });

  describe('getJournalById', () => {
    it('should return journal by id', async () => {
      const userId = 'user-123';
      const journalId = 'journal-123';
      const mockJournal: Journal = {
        journalId,
        userId,
        title: 'Test Journal',
        body: 'Test body',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockJournalService.getJournalById.mockResolvedValue(mockJournal);

      const mockRequest = {
        user: { userId },
      } as Request & { user: { userId: string } };

      const result = await controller.getJournalById(mockRequest, journalId);

      expect(journalService.getJournalById).toHaveBeenCalledWith(
        userId,
        journalId
      );
      expect(result).toEqual(mockJournal);
    });

    it('should throw NotFoundException when journal not found', async () => {
      const userId = 'user-123';
      const journalId = 'nonexistent';

      mockJournalService.getJournalById.mockResolvedValue(null);

      const mockRequest = {
        user: { userId },
      } as Request & { user: { userId: string } };

      await expect(
        controller.getJournalById(mockRequest, journalId)
      ).rejects.toThrow(NotFoundException);
      await expect(
        controller.getJournalById(mockRequest, journalId)
      ).rejects.toThrow('Journal not found');
    });
  });

  describe('updateJournal', () => {
    it('should update journal title and body', async () => {
      const userId = 'user-123';
      const journalId = 'journal-123';
      const updateDto: UpdateJournalDto = {
        title: 'Updated Title',
        body: 'Updated body',
      };

      const mockUpdatedJournal: Journal = {
        journalId,
        userId,
        title: updateDto.title,
        body: updateDto.body,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockJournalService.updateJournal.mockResolvedValue(mockUpdatedJournal);

      const mockRequest = {
        user: { userId },
      } as Request & { user: { userId: string } };

      const result = await controller.updateJournal(
        mockRequest,
        journalId,
        updateDto
      );

      expect(journalService.updateJournal).toHaveBeenCalledWith(
        userId,
        journalId,
        updateDto
      );
      expect(result).toEqual(mockUpdatedJournal);
    });

    it('should update journal with only title', async () => {
      const userId = 'user-456';
      const journalId = 'journal-456';
      const updateDto: UpdateJournalDto = {
        title: 'New Title',
      };

      const mockUpdatedJournal: Journal = {
        journalId,
        userId,
        title: updateDto.title,
        body: 'Original body',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockJournalService.updateJournal.mockResolvedValue(mockUpdatedJournal);

      const mockRequest = {
        user: { userId },
      } as Request & { user: { userId: string } };

      const result = await controller.updateJournal(
        mockRequest,
        journalId,
        updateDto
      );

      expect(result.title).toBe('New Title');
      expect(result.body).toBe('Original body');
    });

    it('should update journal with only body', async () => {
      const userId = 'user-789';
      const journalId = 'journal-789';
      const updateDto: UpdateJournalDto = {
        body: 'Updated body content',
      };

      const mockUpdatedJournal: Journal = {
        journalId,
        userId,
        title: 'Original Title',
        body: updateDto.body,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockJournalService.updateJournal.mockResolvedValue(mockUpdatedJournal);

      const mockRequest = {
        user: { userId },
      } as Request & { user: { userId: string } };

      const result = await controller.updateJournal(
        mockRequest,
        journalId,
        updateDto
      );

      expect(result.title).toBe('Original Title');
      expect(result.body).toBe('Updated body content');
    });
  });
});
