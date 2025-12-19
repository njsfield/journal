import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { randomUUID } from 'crypto';

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

@Injectable()
export class PromptsService {
  private readonly logger = new Logger(PromptsService.name);
  private readonly openaiApiKey: string;

  constructor(private readonly databaseService: DatabaseService) {
    this.openaiApiKey = process.env.OPENAI_API_KEY || '';
    if (!this.openaiApiKey) {
      this.logger.warn('OPENAI_API_KEY not set in environment variables');
    }
  }

  async generatePromptsForAllUsers(): Promise<void> {
    this.logger.log('Starting daily prompt generation for all users');

    try {
      // Get all user IDs
      const userIds = await this.databaseService.userPromptsDAL.getAllUserIds();
      this.logger.log(`Found ${userIds.length} users to process`);

      let successCount = 0;
      let skipCount = 0;
      let errorCount = 0;

      for (const userId of userIds) {
        try {
          await this.generatePromptForUser(userId);
          successCount++;
        } catch (error) {
          if (error.message.includes('No analysis found')) {
            this.logger.log(`Skipping user ${userId}: No analysis available`);
            skipCount++;
          } else {
            this.logger.error(`Error generating prompt for user ${userId}:`, error.message);
            errorCount++;
          }
        }
      }

      this.logger.log(
        `Prompt generation complete: ${successCount} successful, ${skipCount} skipped (no analysis), ${errorCount} errors`
      );
    } catch (error) {
      this.logger.error('Fatal error in prompt generation:', error);
      throw error;
    }
  }

  private async generatePromptForUser(userId: string): Promise<void> {
    // Get user's latest analysis
    const analysis = await this.databaseService.userAnalysisDAL.getLatestAnalysisByUserId(userId);

    if (!analysis) {
      throw new Error(`No analysis found for user ${userId}`);
    }

    // Get user's most recent journal entry
    const journals = await this.databaseService.journalDAL.getJournalsByUserId(userId, { pageSize: 1 });
    const latestJournal = journals[0];

    if (!latestJournal) {
      throw new Error(`No journal entries found for user ${userId}`);
    }

    // Generate prompt using OpenAI
    const prompt = await this.generatePromptWithOpenAI(
      analysis.summary,
      latestJournal.title || '',
      latestJournal.body
    );

    // Store the prompt
    const promptId = randomUUID();
    await this.databaseService.userPromptsDAL.createPrompt(promptId, userId, prompt);

    this.logger.log(`Generated prompt for user ${userId}: "${prompt.substring(0, 50)}..."`);
  }

  private async generatePromptWithOpenAI(
    analysis: string,
    latestJournalTitle: string,
    latestJournalBody: string
  ): Promise<string> {
    const systemPrompt = `You are a thoughtful therapist helping someone with their personal growth through journaling. Based on their psychological analysis and most recent journal entry, generate ONE single, meaningful question or prompt that encourages deep reflection and self-discovery.

The prompt should:
- Be concise (1-2 sentences maximum)
- Be thought-provoking and encourage introspection
- Build on themes from their analysis
- Connect to their recent journal entry
- Help them explore emotions, patterns, or growth areas
- Be phrased as a gentle question or prompt for reflection

Examples of good prompts:
- "How might the pattern of self-criticism you mentioned relate to your recent feelings about your work project?"
- "What would it feel like to show yourself the same compassion you extend to others?"
- "Consider a moment today when you felt most authentic - what made that possible?"`;

    const userPrompt = `ANALYSIS:
${analysis}

LATEST JOURNAL ENTRY:
Title: ${latestJournalTitle || 'Untitled'}
${latestJournalBody}

Generate one reflective prompt for their next journal entry:`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.openaiApiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 150,
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI API error: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const data = await response.json() as OpenAIResponse;
    return data.choices[0].message.content.trim();
  }
}
