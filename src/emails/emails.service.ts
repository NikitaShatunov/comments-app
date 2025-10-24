import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { User } from 'src/users/entities/user.entity';
@Injectable()
export class EmailsService {
  constructor(@InjectQueue('email') private emailQueue: Queue) {}

  buildWelcomeEmail(user: Omit<User, 'password'>) {
    return {
      to: user.email,
      subject: 'Welcome!',
      body: `Hello ${user.name}, welcome to our service!`,
    };
  }

  async addToQueue(emailData: { to: string; subject: string; body: string }) {
    await this.emailQueue.add('send', emailData, {
      attempts: 3,
      backoff: 5000,
      removeOnComplete: true,
    });
  }

  async sendEmailDirect(to: string, subject: string, body: string) {
    // Здесь реальный вызов AWS SES
    console.log(`Sending email via SES to ${to}`);

    // имитация задержки
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // имитация ошибки
    throw new Error('SES is not responding');
    // await this.sesClient.sendEmail({ ... });
  }
}
