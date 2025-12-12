import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  Logger,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { JournalService } from './journal.service';
import { CreateJournalDto } from './dto/create-journal.dto';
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
}
