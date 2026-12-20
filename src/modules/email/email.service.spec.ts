import { EMAIL_QUEUE_TOPIC, EmailService } from './email.service';
import { QueueService } from '../queue/queue.service';

describe('EmailService', () => {
  it('enqueues email payload on the email queue topic', async () => {
    const queueService = {
      send: jest.fn().mockResolvedValue({ messageId: 'msg-2' }),
    } as unknown as QueueService;

    const service = new EmailService(queueService);
    const payload = {
      from: 'WebsiteContact@resend.dev',
      to: 'owner@example.com',
      subject: 'Hi',
      html: 'Hello<br>world',
    };

    const result = await service.send(payload);

    expect(queueService.send).toHaveBeenCalledWith(
      EMAIL_QUEUE_TOPIC,
      payload,
      undefined,
    );
    expect(result).toEqual({ messageId: 'msg-2' });
  });
});
