import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Kafka, Producer } from 'kafkajs';

@Injectable()
export class KafkaProducerService implements OnModuleInit, OnModuleDestroy {
  private producer: Producer;
  private kafka: Kafka;

  constructor() {
    this.kafka = new Kafka({
      clientId: process.env.KAFKA_CLIENT_ID || 'journal-analysis',
      brokers: (process.env.KAFKA_BROKERS || 'localhost:9093').split(','),
    });
    this.producer = this.kafka.producer();
  }

  async onModuleInit() {
    await this.producer.connect();
    console.log('Kafka producer connected');
  }

  async publishAnalysisUpdated(payload: {
    userId: string;
    analysisId: string;
    createdAt: string;
  }) {
    const topic = process.env.KAFKA_TOPIC_ANALYSIS_UPDATED || 'analysis.updated';

    await this.producer.send({
      topic,
      messages: [
        {
          key: payload.userId,
          value: JSON.stringify(payload),
          headers: {
            eventType: 'ANALYSIS_UPDATED',
          },
        },
      ],
    });

    console.log(`Published ANALYSIS_UPDATED event for user ${payload.userId}`);
  }

  async onModuleDestroy() {
    await this.producer.disconnect();
  }
}
