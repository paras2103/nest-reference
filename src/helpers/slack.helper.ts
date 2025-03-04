import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class SlackHelper {
	private readonly logger = new Logger(SlackHelper.name);
	private readonly slackWebhookUrl: string;

	constructor(private readonly configService: ConfigService, private readonly httpService: HttpService) {
		this.slackWebhookUrl = this.configService.get<string>('slack.webhookUrl');
	}

	async sendNotification(userName: string): Promise<void> {
		if (!this.slackWebhookUrl) {
			this.logger.error('SLACK_WEBHOOK_URL is not set in environment variables.');
			return;
		}

		const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
		const message = { text: `👤 *${userName}* just logged in at *${timestamp}*` };

		try {
			await firstValueFrom(this.httpService.post(this.slackWebhookUrl, message));
			this.logger.log(`Slack notification sent`);
		} catch (error) {
			this.logger.error(`Failed to send Slack notification: ${error.response?.data || error.message}`);
		}
	}
}
