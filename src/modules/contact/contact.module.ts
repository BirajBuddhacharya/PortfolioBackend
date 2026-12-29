import { Module } from '@nestjs/common';
import { ContactService } from './contact.service';
import { ContactController } from './public.contact.controller';
import { AdminContactController } from './admin.contact.controller';
import { ContactLinkController } from './contact-link.controller';
import { ContactBaseService } from './common/contact.base.service';
import { ContactLinkService } from './contact-link.service';
import { EmailModule } from '../email/email.module';

@Module({
  imports: [EmailModule],
  controllers: [
    ContactController,
    AdminContactController,
    ContactLinkController,
  ],
  providers: [ContactService, ContactBaseService, ContactLinkService],
  exports: [ContactBaseService, ContactLinkService],
})
export class ContactModule {}
