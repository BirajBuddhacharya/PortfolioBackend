import { Injectable } from '@nestjs/common';
import { QueueClient } from '@vercel/queue';

export interface QueueSendOptions {
  delaySeconds?: number;
  idempotencyKey?: string;
  retentionSeconds?: number;
  headers?: Record<string, string>;
}

export interface QueueSendResult {
  messageId: string | null;
}

@Injectable()
export class QueueService {
  // Initialized lazily so importing/instantiating the module works without
  // Vercel local broker env vars until a message is actually sent.
  private client?: QueueClient;

  private getClient(): QueueClient {
    this.client ??= new QueueClient();
    return this.client;
  }

  async send<T>(
    topic: string,
    payload: T,
    options?: QueueSendOptions,
  ): Promise<QueueSendResult> {
    return this.getClient().send(topic, payload, options);
  }
}
