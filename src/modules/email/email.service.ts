import { Injectable } from '@nestjs/common';
import {
  QueueSendOptions,
  QueueSendResult,
  QueueService,
} from '../queue/queue.service';

export const EMAIL_QUEUE_TOPIC = 'email-send';

export interface SendEmailPayload {
  from: string;
  to: string | string[];
  subject: string;
  html: string;
}

@Injectable()
export class EmailService {
  constructor(private readonly queueService: QueueService) {}

  send(
    payload: SendEmailPayload,
    options?: QueueSendOptions,
  ): Promise<QueueSendResult> {
    return this.queueService.send(EMAIL_QUEUE_TOPIC, payload, options);
  }
}
