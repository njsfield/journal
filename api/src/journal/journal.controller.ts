import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  Logger,
  HttpCode,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { JournalService } from './journal.service';
import { CreateJournalDto } from './dto/create-journal.dto';
import { UpdateJournalDto } from './dto/update-journal.dto';
import { PaginatedJournalsDto } from './dto/paginated-journals.dto';
import { Journal } from '@journal/data-access-postgres';

@Controller('journals')
export class JournalController {
  private readonly logger = new Logger(JournalController.name);

  constructor(private readonly journalService: JournalService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createJournal(
    @Req() req: Request & { user: { userId: string } },
    @Body() createJournalDto: CreateJournalDto
  ): Promise<Journal> {
    const userId = req.user.userId;
    this.logger.log(`Journal creation request from user ${userId}`);

    return this.journalService.createJournal(userId, createJournalDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async getJournals(
    @Req() req: Request & { user: { userId: string } },
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string
  ): Promise<PaginatedJournalsDto> {
    const userId = req.user.userId;
    const pageNum = page ? parseInt(page, 10) : 1;
    const pageSizeNum = pageSize ? parseInt(pageSize, 10) : 10;

    this.logger.log(
      `Fetching journals for user ${userId} (page: ${pageNum}, pageSize: ${pageSizeNum})`
    );

    return this.journalService.getJournalsByUserId(
      userId,
      pageNum,
      pageSizeNum
    );
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getJournalById(
    @Req() req: Request & { user: { userId: string } },
    @Param('id') journalId: string
  ): Promise<Journal> {
    const userId = req.user.userId;
    this.logger.log(`Fetching journal ${journalId} for user ${userId}`);

    const journal = await this.journalService.getJournalById(userId, journalId);

    if (!journal) {
      throw new NotFoundException('Journal not found');
    }

    return journal;
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async updateJournal(
    @Req() req: Request & { user: { userId: string } },
    @Param('id') journalId: string,
    @Body() updateJournalDto: UpdateJournalDto
  ): Promise<Journal> {
    const userId = req.user.userId;
    this.logger.log(`Updating journal ${journalId} for user ${userId}`);

    return this.journalService.updateJournal(
      userId,
      journalId,
      updateJournalDto
    );
  }
}
