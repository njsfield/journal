import { Module } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { PromptsService } from '../prompts/prompts.service';

@Module({
  providers: [DatabaseService, PromptsService],
  exports: [PromptsService],
})
export class AppModule {}
