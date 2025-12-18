import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { KafkaModule } from '../kafka/kafka.module';
import { GatewayModule } from '../gateway/gateway.module';
import { NotificationModule } from '../notification/notification.module';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [
    DatabaseModule,
    GatewayModule,
    NotificationModule,
    KafkaModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
