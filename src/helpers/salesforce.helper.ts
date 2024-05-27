// src/utils/salesforce-helper.service.ts

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { URLSearchParams } from 'url';

@Injectable()
export class SalesforceHelper {
	constructor(private readonly configService: ConfigService, private readonly httpService: HttpService) {}

	async getSalesforceToken(code: string, codeVerifier: string): Promise<any> {
		const salesforceClientId = this.configService.get<string>('salesforce.clientId');
		const salesforceClientSecret = this.configService.get<string>('salesforce.clientSecret');
		const salesforceCallbackUrl = this.configService.get<string>('salesforce.callbackUrl');
		const salesforceAuthTokenUrl = this.configService.get<string>('salesforce.authTokenUrl');

		const response = await firstValueFrom(
			this.httpService.post(
				`${salesforceAuthTokenUrl}/token`,
				new URLSearchParams({
					grant_type: 'authorization_code',
					code,
					code_verifier: codeVerifier,
					client_id: salesforceClientId,
					client_secret: salesforceClientSecret,
					redirect_uri: salesforceCallbackUrl
				}).toString(),
				{
					headers: {
						'Content-Type': 'application/x-www-form-urlencoded'
					}
				}
			)
		);

		return response.data;
	}

	async getSalesforceUserInfo(accessToken: string): Promise<any> {
		const salesforceAuthTokenUrl = this.configService.get<string>('salesforce.authTokenUrl');

		const headers = {
			Authorization: `Bearer ${accessToken}`
		};

		const response = await firstValueFrom(this.httpService.get(`${salesforceAuthTokenUrl}/userinfo`, { headers }));

		return response.data;
	}
}
