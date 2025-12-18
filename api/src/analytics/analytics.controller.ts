import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AnalyticsService } from './analytics.service';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('latest')
  async getLatestAnalysis(@Request() req) {
    const userId = req.user.userId;
    const analysis = await this.analyticsService.getLatestAnalysis(userId);

    if (!analysis) {
      return { analysis: null };
    }

    return { analysis };
  }
}
