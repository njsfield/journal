import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Kafka, Producer } from 'kafkajs';
import { v4 as uuidv4 } from 'uuid';

export interface JournalEvent {
  eventId: string;
  eventType: 'JOURNAL_CREATED' | 'JOURNAL_UPDATED' | 'JOURNAL_DELETED';
  timestamp: string;
  version: string;
  payload: {
    userId: string;
    journalId: string;
    title?: string;
    createdAt: string;
  };
}

@Injectable()
export class EventProducerService implements OnModuleInit {
  private readonly logger = new Logger(EventProducerService.name);
  private producer: Producer;
  private readonly kafka: Kafka;
  private readonly topic: string;

  constructor() {
    const brokers = process.env.KAFKA_BROKERS?.split(',') || ['localhost:9093'];
    const clientId = process.env.KAFKA_CLIENT_ID || 'journal-api';
    this.topic = process.env.KAFKA_TOPIC_JOURNAL_EVENTS || 'journal.events';

    this.kafka = new Kafka({
      clientId,
      brokers,
    });

    this.producer = this.kafka.producer();
  }

  async onModuleInit() {
    try {
      await this.producer.connect();
      this.logger.log(
        `Event producer connected to Kafka brokers: ${
          process.env.KAFKA_BROKERS || 'localhost:9093'
        }`
      );
    } catch (error) {
      this.logger.error('Failed to connect event producer to Kafka', error);
      // Don't throw - allow the app to start even if Kafka is unavailable
    }
  }

  async publishJournalCreatedEvent(
    userId: string,
    journalId: string,
    title: string,
    createdAt: Date
  ): Promise<void> {
    const event: JournalEvent = {
      eventId: uuidv4(),
      eventType: 'JOURNAL_CREATED',
      timestamp: new Date().toISOString(),
      version: '1.0',
      payload: {
        userId,
        journalId,
        title,
        createdAt: createdAt.toISOString(),
      },
    };

    try {
      await this.producer.send({
        topic: this.topic,
        messages: [
          {
            key: userId,
            value: JSON.stringify(event),
          },
        ],
      });

      this.logger.log(
        `Published JOURNAL_CREATED event for journal ${journalId} (eventId: ${event.eventId})`
      );
    } catch (error) {
      // Fire-and-forget: log error but don't throw
      this.logger.error(
        `Failed to publish JOURNAL_CREATED event for journal ${journalId}`,
        error
      );
    }
  }

  async onModuleDestroy() {
    try {
      await this.producer.disconnect();
      this.logger.log('Event producer disconnected from Kafka');
    } catch (error) {
      this.logger.error('Error disconnecting event producer', error);
    }
  }
}
