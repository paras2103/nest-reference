import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { URLSearchParams } from 'url';

@Injectable()
export class SalesforceHelper {
	constructor(private readonly configService: ConfigService, private readonly httpService: HttpService) {}

	async getToken(code: string, codeVerifier: string): Promise<any> {
		const clientId = this.configService.get<string>('salesforce.clientId');
		const clientSecret = this.configService.get<string>('salesforce.clientSecret');
		const callbackUrl = this.configService.get<string>('salesforce.callbackUrl');
		const authTokenUrl = this.configService.get<string>('salesforce.authTokenUrl');

		const response = await firstValueFrom(
			this.httpService.post(
				`${authTokenUrl}/token`,
				new URLSearchParams({
					grant_type: 'authorization_code',
					code,
					code_verifier: codeVerifier,
					client_id: clientId,
					client_secret: clientSecret,
					redirect_uri: callbackUrl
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

	async refreshToken(refreshToken: string): Promise<any> {
		const clientId = this.configService.get<string>('salesforce.clientId');
		const clientSecret = this.configService.get<string>('salesforce.clientSecret');
		const authTokenUrl = this.configService.get<string>('salesforce.authTokenUrl');

		const response = await firstValueFrom(
			this.httpService.post(
				`${authTokenUrl}/token`,
				new URLSearchParams({
					grant_type: 'refresh_token',
					refresh_token: refreshToken,
					client_id: clientId,
					client_secret: clientSecret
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

	async getUserInfo(accessToken: string): Promise<any> {
		const authTokenUrl = this.configService.get<string>('salesforce.authTokenUrl');

		const headers = {
			Authorization: `Bearer ${accessToken}`
		};

		const response = await firstValueFrom(this.httpService.get(`${authTokenUrl}/userinfo`, { headers }));

		return response.data;
	}
}
