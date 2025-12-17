import { Module } from '@nestjs/common';
import { EventsController } from './events.controller';
import { AnalyticsModule } from '../analytics/analytics.module';

@Module({
  imports: [AnalyticsModule],
  controllers: [EventsController],
})
export class EventsModule {}
