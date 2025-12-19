import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class PromptsService {
  private readonly logger = new Logger(PromptsService.name);

  constructor(private readonly databaseService: DatabaseService) {}

  async getLatestPromptForUser(userId: string) {
    const prompt = await this.databaseService.userPromptsDAL.getUnacknowledgedPromptForUser(
      userId
    );

    if (!prompt) {
      return null;
    }

    return {
      promptId: prompt.promptId,
      prompt: prompt.prompt,
      createdAt: prompt.createdAt,
    };
  }

  async acknowledgePrompt(promptId: string): Promise<void> {
    await this.databaseService.userPromptsDAL.acknowledgePrompt(promptId);
    this.logger.log(`Prompt ${promptId} acknowledged`);
  }
}
