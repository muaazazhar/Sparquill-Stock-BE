import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import {
  accessRequestReceivedEmail,
  accessRequestStatusEmail,
  passwordResetOtpEmail,
  welcomeAccountEmail,
} from './email.templates';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly resend: Resend | null;
  private readonly from: string;
  private readonly frontendUrl: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY');
    this.from =
      this.configService.get<string>('EMAIL_FROM') ||
      'Sparquill Stock <onboarding@resend.dev>';
    this.frontendUrl = this.configService.get<string>('FRONTEND_URL') || '';
    this.resend = apiKey ? new Resend(apiKey) : null;
  }

  isConfigured() {
    return Boolean(this.resend && this.from);
  }

  async sendWelcomeAccount(params: {
    to: string;
    name: string;
    loginEmail: string;
    temporaryPassword: string;
  }) {
    const template = welcomeAccountEmail({
      ...params,
      frontendUrl: this.frontendUrl,
    });
    return this.send({
      to: params.to,
      subject: template.subject,
      html: template.html,
    });
  }

  async sendPasswordResetOtp(params: {
    to: string;
    name?: string;
    otp: string;
  }) {
    const template = passwordResetOtpEmail({
      ...params,
      frontendUrl: this.frontendUrl,
    });
    return this.send({
      to: params.to,
      subject: template.subject,
      html: template.html,
    });
  }

  async sendAccessRequestReceived(params: {
    to: string;
    name: string;
    organization: string;
  }) {
    const template = accessRequestReceivedEmail({
      ...params,
      frontendUrl: this.frontendUrl,
    });
    return this.send({
      to: params.to,
      subject: template.subject,
      html: template.html,
    });
  }

  async sendAccessRequestStatus(params: {
    to: string;
    name: string;
    status: string;
    notes?: string;
  }) {
    const template = accessRequestStatusEmail({
      ...params,
      frontendUrl: this.frontendUrl,
    });
    return this.send({
      to: params.to,
      subject: template.subject,
      html: template.html,
    });
  }

  private async send(message: { to: string; subject: string; html: string }) {
    if (!this.resend) {
      this.logger.warn(
        `Skipped email "${message.subject}" to ${message.to}: RESEND_API_KEY is not set`,
      );
      return false;
    }

    const { error } = await this.resend.emails.send({
      from: this.from,
      to: message.to,
      subject: message.subject,
      html: message.html,
    });

    if (error) {
      this.logger.error(
        `Failed to send "${message.subject}" to ${message.to}: ${error.message}`,
      );
      return false;
    }

    this.logger.log(`Sent "${message.subject}" to ${message.to}`);
    return true;
  }
}
