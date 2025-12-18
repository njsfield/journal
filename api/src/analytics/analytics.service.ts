import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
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

  constructor(private databaseService: DatabaseService) {
    this.openaiApiKey = process.env.OPENAI_API_KEY || '';
    if (!this.openaiApiKey) {
      this.logger.warn('OPENAI_API_KEY not set in environment variables');
    }
  }

  async generateAnalysis(
    userId: string
  ): Promise<{ analysisId: string; summary: string; createdAt: Date }> {
    this.logger.log(`Generating analysis for user: ${userId}`);

    // Fetch last 10 journal entries
    const journals = await this.databaseService.journalDAL.getJournalsByUserId(
      userId,
      { page: 1, pageSize: 10 }
    );

    if (journals.length === 0) {
      throw new Error('No journal entries found for analysis');
    }

    this.logger.log(`Found ${journals.length} journal entries for analysis`);

    // Prepare entries text for OpenAI
    const entriesText = journals
      .map((journal, index) => {
        const title = journal.title || 'Untitled';
        return `Entry ${index + 1} (${title}):\n${journal.body}`;
      })
      .join('\n\n---\n\n');

    // Call OpenAI API
    const prompt = `${CORE_ANALYSIS_PROMPT}\n\nJournal Entries:\n\n${entriesText}`;

    this.logger.log('Calling OpenAI API for analysis');
    const summary = await this.callOpenAI(prompt);

    // Store the analysis
    const analysisId = uuidv4();
    const analysis = await this.databaseService.userAnalysisDAL.createAnalysis(
      analysisId,
      userId,
      summary
    );

    this.logger.log(`Analysis created with ID: ${analysisId}`);

    return analysis;
  }

  async getLatestAnalysis(userId: string) {
    return this.databaseService.userAnalysisDAL.getLatestAnalysisByUserId(
      userId
    );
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
        max_tokens: 1000,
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
