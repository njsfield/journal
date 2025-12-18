import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { KafkaProducerService } from '../kafka/kafka-producer.service';
import { v4 as uuidv4 } from 'uuid';

const CORE_ANALYSIS_PROMPT = `
  Generate me a psychological analysis (schema therapy style) of these journal entries.
  Direct the analysis at the reader ('you'), as succinct text - 5-6 paragraphs.
  Write the response in markdown format.

  IMPORTANT: When including quotes from the journal entries or previous analysis, you MUST format them as markdown blockquotes on their own lines:
  - Place the quote on a NEW LINE after the introductory text
  - Start the line with > followed by a space
  - Add a blank line before and after each blockquote

  Example format:
  Your entry reveals emotional patterns.

  > This is a quote from the journal

  This shows your thought process continues here.

  For this analysis, quote 1 or 2 small snippets from the latest journal, and also keep 3-4 quotes from the existing analysis.
`;

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);
  private readonly openaiApiKey: string;

  constructor(
    private readonly databaseService: DatabaseService,
    private readonly kafkaProducerService: KafkaProducerService
  ) {
    this.openaiApiKey = process.env.OPENAI_API_KEY || '';
    if (!this.openaiApiKey) {
      this.logger.warn('OPENAI_API_KEY not set in environment variables');
    }
  }

  async generateAnalysisForJournal(
    userId: string,
    journalId: string
  ): Promise<void> {
    this.logger.log(
      `Generating incremental analysis for journal ${journalId}, user ${userId}`
    );

    // Fetch the specific journal entry
    const journal = await this.databaseService.journalDAL.getJournalById(
      journalId
    );

    if (!journal) {
      throw new Error(`Journal ${journalId} not found`);
    }

    if (journal.userId !== userId) {
      throw new Error(`Journal ${journalId} does not belong to user ${userId}`);
    }

    this.logger.log(`Found journal entry: ${journal.title || 'Untitled'}`);

    // Fetch previous analysis (if exists)
    const previousAnalysis =
      await this.databaseService.userAnalysisDAL.getLatestAnalysisByUserId(
        userId
      );

    const previousAnalysisText = previousAnalysis
      ? previousAnalysis.summary
      : 'No previous analysis available. This is the first analysis.';

    this.logger.log(
      `Previous analysis ${previousAnalysis ? 'found' : 'not found'}`
    );

    // Build incremental analysis prompt
    const journalText = `Title: ${journal.title || 'Untitled'}\n${
      journal.body
    }`;
    const prompt = `Factoring in this latest journal entry - ${journalText} - and this previous analysis of journal entries - ${previousAnalysisText} - ${CORE_ANALYSIS_PROMPT}.`;

    this.logger.log('Calling OpenAI API for incremental analysis');
    const summary = await this.callOpenAI(prompt);

    // Store the new analysis
    const analysisId = uuidv4();
    await this.databaseService.userAnalysisDAL.createAnalysis(
      analysisId,
      userId,
      summary
    );

    this.logger.log(
      `Incremental analysis created with ID: ${analysisId} for journal ${journalId}`
    );

    // Publish Kafka event for notification service
    await this.kafkaProducerService.publishAnalysisUpdated({
      userId,
      analysisId,
      createdAt: new Date().toISOString(),
    });

    this.logger.log(`Published ANALYSIS_UPDATED event for user ${userId}`);
  }

  private async callOpenAI(prompt: string): Promise<string> {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.openaiApiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 800,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      this.logger.error(`OpenAI API error: ${error}`);
      throw new Error(
        `OpenAI API error: ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();
    return data.choices[0].message.content;
  }
}
