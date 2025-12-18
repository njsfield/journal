import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { EventsModule } from '../events/events.module';
import { AnalyticsModule } from '../analytics/analytics.module';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule, AnalyticsModule, EventsModule],
  controllers: [AppController],
})
export class AppModule {}
