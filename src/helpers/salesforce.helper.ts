import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import * as jwt from 'jsonwebtoken';
import { URLSearchParams } from 'url';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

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

	async getSalesforceAccessTokenByExchange(oktaToken: string, email: string): Promise<any> {
		let privateKey: string;
		try {
			privateKey = fs.readFileSync(path.resolve(__dirname, '../../../salesforce_private_key.pem'), 'utf-8');
			console.log('privateKey', privateKey);
		} catch (error) {
			console.error('Error in getSalesforceAccessTokenByExchange:', error);
			throw error;
		}

		// const privateKey = process.env.SALESFORCE_PRIVATE_KEY.replace(/\\n/g, '\n');
		let decoded: any = {};
		if (oktaToken) {
			decoded = jwt.decode(oktaToken);
		} else if (email) {
			decoded.sub = email;
		}
		let subPostfix = '';
		if (process.env.NODE_ENV !== 'production') {
			subPostfix = '.general';
			if (decoded.sub != 'poi@accel.com') {
				subPostfix = '.accel.general';
			}
		}

		const token = jwt.sign(
			{
				iss: process.env.OKTA_SALESFORCE_CLIENT_ID,
				sub: decoded.sub + subPostfix,
				aud: process.env.OKTA_SALESFORCE_AUDIENCE,
				exp: Math.floor(Date.now() / 1000) + 300
			},
			privateKey,
			{ algorithm: 'RS256' }
		);

		const form = new URLSearchParams();
		form.append('grant_type', 'urn:ietf:params:oauth:grant-type:jwt-bearer');
		form.append('assertion', token);

		try {
			const res = await axios.post(`${process.env.OKTA_SALESFORCE_AUDIENCE}/services/oauth2/token`, form.toString(), {
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded'
				}
			});
			res.data.email = decoded.sub;
			return res.data;
		} catch (error) {
			console.error('Salesforce Token Exchange Error:', error.response?.data || error.message);
			throw error;
		}
	}
}
