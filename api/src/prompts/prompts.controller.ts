import { Controller, Get, Post, Body, Req, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { PromptsService } from './prompts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('prompts')
@UseGuards(JwtAuthGuard)
export class PromptsController {
  constructor(private readonly promptsService: PromptsService) {}

  @Get('latest')
  async getLatestPrompt(@Req() req: any) {
    const userId = req.user.userId;
    const prompt = await this.promptsService.getLatestPromptForUser(userId);

    if (!prompt) {
      return { prompt: null };
    }

    return { prompt };
  }

  @Post('acknowledge')
  @HttpCode(HttpStatus.NO_CONTENT)
  async acknowledgePrompt(@Body() body: { promptId: string }) {
    await this.promptsService.acknowledgePrompt(body.promptId);
  }
}
