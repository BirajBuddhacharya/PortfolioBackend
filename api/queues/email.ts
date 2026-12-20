import { QueueClient } from '@vercel/queue';
import { Resend } from 'resend';
import type { SendEmailPayload } from '../../src/modules/email/email.service';

const queue = new QueueClient();

export default queue.handleNodeCallback<SendEmailPayload>(async (message) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error('RESEND_API_KEY is not configured');
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send(message);
  if (error) {
    throw new Error(`Resend failed: ${error.message}`);
  }
});
