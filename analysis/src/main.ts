import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { AppModule } from './app/app.module';
import { Logger } from '@nestjs/common';
import { config } from '@dotenvx/dotenvx';

config({ path: ['.env.local', '.env'], quiet: true });

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  // Create hybrid application (HTTP + Kafka)
  const app = await NestFactory.create(AppModule);

  // Configure Kafka microservice
  const brokers = process.env.KAFKA_BROKERS?.split(',') || ['localhost:9093'];
  const clientId = process.env.KAFKA_CLIENT_ID || 'journal-consumer';
  const consumerGroupId =
    process.env.KAFKA_CONSUMER_GROUP_ID || 'journal-analysis-group';

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId,
        brokers,
      },
      consumer: {
        groupId: consumerGroupId,
      },
    },
  });

  // Start both microservice and HTTP server
  await app.startAllMicroservices();
  await app.listen(3001);

  logger.log(`Event consumer service listening on port 3001`);
  logger.log(`Kafka consumer connected to: ${brokers.join(', ')}`);
  logger.log(`Consumer group: ${consumerGroupId}`);
}

bootstrap();
