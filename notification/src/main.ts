import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger } from '@nestjs/common';
import { AppModule } from './app/app.module';
import { config } from '@dotenvx/dotenvx';

config({ path: ['.env.local', '.env'] });

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  // Create hybrid application (HTTP + Kafka + WebSocket)
  const app = await NestFactory.create(AppModule, { cors: true });

  // Add Kafka microservice
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId: process.env.KAFKA_CLIENT_ID || 'journal-notification',
        brokers: (process.env.KAFKA_BROKERS || 'localhost:9093').split(','),
      },
      consumer: {
        groupId: process.env.KAFKA_CONSUMER_GROUP_ID || 'journal-notification-group',
      },
    },
  });

  await app.startAllMicroservices();
  await app.listen(3002);

  logger.log('Notification service running on http://localhost:3002');
  logger.log('Socket.IO server ready for connections');
  logger.log(`Kafka brokers: ${process.env.KAFKA_BROKERS || 'localhost:9093'}`);
  logger.log(`Consumer group: ${process.env.KAFKA_CONSUMER_GROUP_ID || 'journal-notification-group'}`);
}

bootstrap();
