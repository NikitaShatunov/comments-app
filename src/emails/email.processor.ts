// email.processor.ts
import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { EmailsService } from './emails.service';
import { Injectable } from '@nestjs/common';

@Processor('email')
@Injectable()
export class EmailProcessor {
  constructor(private readonly emailsService: EmailsService) {}

  @Process('send')
  async handleSend(job: Job) {
    const { to, subject, body } = job.data;

    try {
      // Только делегируем сервису
      await this.emailsService.sendEmailDirect(to, subject, body);
      console.log(`Email sent to ${to}`);
    } catch (error) {
      console.error(`Failed to send email to ${to}`, error);
      throw error; // Bull поймает и повторит задачу
    }
  }
}
