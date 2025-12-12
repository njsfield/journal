import { Test, TestingModule } from '@nestjs/testing';
import { JournalController } from './journal.controller';
import { JournalService } from './journal.service';
import { CreateJournalDto } from './dto/create-journal.dto';
import { Journal } from '@journal/data-access-postgres';

describe('JournalController', () => {
  let controller: JournalController;
  let journalService: jest.Mocked<JournalService>;

  const mockJournalService = {
    createJournal: jest.fn(),
    getJournalsByUserId: jest.fn(),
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
});
