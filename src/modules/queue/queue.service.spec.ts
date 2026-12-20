import { QueueClient } from '@vercel/queue';
import { QueueService } from './queue.service';

jest.mock('@vercel/queue');

describe('QueueService', () => {
  it('delegates send to Vercel QueueClient', async () => {
    const sendMock = jest.fn().mockResolvedValue({ messageId: 'msg-1' });
    (QueueClient as jest.Mock).mockImplementation(() => ({ send: sendMock }));

    const service = new QueueService();
    const result = await service.send(
      'email-send',
      { hello: 'world' },
      { delaySeconds: 5 },
    );

    expect(sendMock).toHaveBeenCalledWith(
      'email-send',
      { hello: 'world' },
      { delaySeconds: 5 },
    );
    expect(result).toEqual({ messageId: 'msg-1' });
  });
});
