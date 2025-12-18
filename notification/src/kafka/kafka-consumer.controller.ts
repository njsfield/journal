import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { NotificationService } from '../notification/notification.service';

interface AnalysisUpdatedEvent {
  userId: string;
  analysisId: string;
  createdAt: string;
}

@Controller()
export class KafkaConsumerController {
  private readonly logger = new Logger(KafkaConsumerController.name);
  private readonly isDebug = process.env.LOG_LEVEL === 'debug';

  constructor(private notificationService: NotificationService) {}

  @EventPattern('analysis.updated')
  async handleAnalysisUpdated(@Payload() message: any) {
    try {
      this.logger.log('Received analysis.updated event from Kafka');

      if (this.isDebug) {
        this.logger.debug(`Raw message: ${JSON.stringify(message)}`);
        this.logger.debug(`Message type: ${typeof message}`);
        this.logger.debug(`Message keys: ${message ? Object.keys(message).join(', ') : 'null/undefined'}`);
      }

      let event: AnalysisUpdatedEvent;

      // Handle different message formats
      if (!message) {
        this.logger.error('Message is null or undefined');
        return;
      }

      if (typeof message === 'string') {
        // Message is already a string
        event = JSON.parse(message);
      } else if (message.value) {
        // Message has a value property (Buffer or string)
        const value = typeof message.value === 'string'
          ? message.value
          : message.value.toString();
        event = JSON.parse(value);
      } else if (typeof message === 'object') {
        // Message is already parsed
        event = message as AnalysisUpdatedEvent;
      } else {
        this.logger.error(`Unknown message format: ${typeof message}`);
        return;
      }

      if (this.isDebug) {
        this.logger.debug(`Parsed event: ${JSON.stringify(event)}`);
      }

      await this.notificationService.handleAnalysisUpdated(event);
    } catch (error) {
      this.logger.error(`Error processing ANALYSIS_UPDATED event: ${error.message}`, error.stack);
    }
  }
}
