import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from './app/app.module';
import { PromptsService } from './prompts/prompts.service';
import { DatabaseService } from './database/database.service';
import { config } from '@dotenvx/dotenvx';

config({ path: ['.env.local', '.env'] });

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  try {
    logger.log('Starting prompts generation job');

    // Create NestJS application context
    const app = await NestFactory.createApplicationContext(AppModule, {
      logger: ['log', 'error', 'warn'],
    });

    // Get services
    const promptsService = app.get(PromptsService);
    const databaseService = app.get(DatabaseService);

    // Run the prompt generation
    await promptsService.generatePromptsForAllUsers();

    // Cleanup
    await databaseService.close();
    await app.close();

    logger.log('Prompts generation job completed successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Prompts generation job failed:', error);
    process.exit(1);
  }
}

bootstrap();
