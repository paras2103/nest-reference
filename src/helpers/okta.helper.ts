import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import axios from 'axios';
import { URLSearchParams } from 'url';

@Injectable()
export class OktaHelper {
	async createUser(name: string, email: string, password: string) {
		try {
			const formattedName = name.split(' ');
			const createUserResponse = await axios.post(
				`${process.env.OKTA_DOMAIN}/api/v1/users`,
				{
					profile: {
						email,
						login: email,
						firstName: formattedName[0],
						lastName: formattedName[1] || formattedName[0]
					},
					credentials: {
						password: { value: password }
					}
				},
				{
					headers: {
						Authorization: `SSWS ${process.env.OKTA_API_TOKEN}`,
						'Content-Type': 'application/json'
					}
				}
			);

			const userId = createUserResponse.data.id;

			await axios.post(
				`${process.env.OKTA_DOMAIN}/api/v1/apps/${process.env.OKTA_APP_ID}/users/${userId}`,
				{},
				{
					headers: {
						Authorization: `SSWS ${process.env.OKTA_API_TOKEN}`,
						'Content-Type': 'application/json'
					}
				}
			);

			return createUserResponse.data;
		} catch (error) {
			console.error('Error creating or assigning user:', error.response ? error.response.data : error.message);
			throw new HttpException(
				error.response ? error.response.data : error.message,
				error.response?.status || HttpStatus.UNPROCESSABLE_ENTITY
			);
		}
	}

	async revokeToken(token: string): Promise<any> {
		return await axios.post(
			`${process.env.OKTA_ISSUER}/v1/revoke`,
			new URLSearchParams({
				token: token,
				token_type_hint: 'refresh_token'
			}),
			{
				auth: {
					username: process.env.OKTA_CLIENT_ID,
					password: process.env.OKTA_CLIENT_SECRET
				},
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded'
				}
			}
		);
	}

	async refreshToken(refreshToken: string) {
		try {
			const params = new URLSearchParams({
				grant_type: 'refresh_token',
				refresh_token: refreshToken,
				client_id: process.env.OKTA_CLIENT_ID,
				client_secret: process.env.OKTA_CLIENT_SECRET
			});

			const { data } = await axios.post(`${process.env.OKTA_ISSUER}/v1/token`, params);
			return data;
		} catch (error) {
			console.log(error);
		}
	}

	async getAccessToken(code: string, redirect_uri: string) {
		const params = new URLSearchParams({
			grant_type: 'authorization_code',
			code: code,
			redirect_uri,
			client_id: process.env.OKTA_CLIENT_ID,
			client_secret: process.env.OKTA_CLIENT_SECRET
		});

		try {
			const { data } = await axios.post(`${process.env.OKTA_ISSUER}/v1/token`, params);
			return data;
		} catch (err) {
			console.log(err);
			throw new HttpException('Failed to generate token', HttpStatus.UNPROCESSABLE_ENTITY);
		}
	}
}
