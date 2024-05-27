import { Injectable, UnauthorizedException, HttpException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

import { OAuth2Client } from 'google-auth-library';

import { UserService } from '../user/user.service';
import { RedisCacheService } from '../common/service/redis-cache.service';

import { JwtPayload, Tokens } from './types';

import { GoogleLoginDto } from './dto/google-login.dto';
import { TokenDto } from './dto/token.dto';
import { GoogleCodeLoginDto } from './dto/google-code-login.dto';
import { GoogleRefreshTokenDto } from './dto/google-refresh-token.dto';

import { DeviceType } from '../user/entities/user-device.entity';
import { SalesforceCodeLoginDto } from './dto/salesforce-code-login.dto';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class AuthService {
	constructor(
		private configService: ConfigService,
		private jwtService: JwtService,
		private readonly userService: UserService,
		private readonly cacheManager: RedisCacheService,
		private readonly httpService: HttpService
	) {}

	private parseJwt(token: string) {
		return JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
	}

	private async getSalesforceToken(code: string, codeVerifier: string): Promise<any> {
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

	private async getSalesforceUserInfo(accessToken: string): Promise<any> {
		const salesforceAuthTokenUrl = this.configService.get<string>('salesforce.authTokenUrl');

		const headers = {
			Authorization: `Bearer ${accessToken}`
		};

		const response = await firstValueFrom(this.httpService.get(`${salesforceAuthTokenUrl}/userinfo`, { headers }));

		return response.data;
	}

	async googleAuthRedirect(user: any) {
		const payload = {
			sub: user.userId,
			email: user.email,
			name: user.name
		};

		const tokens = await this.getTokens(payload);

		const yearTTL = 365 * 24 * 60 * 60;
		await this.cacheManager.set(tokens.refresh_token, payload, yearTTL);
		await this.cacheManager.set(user.userId, user, yearTTL);

		return {
			tokens,
			user
		};
	}

	async googleLogin(googleLoginDto: GoogleLoginDto) {
		const cachedToken = await this.cacheManager.get(googleLoginDto.idToken);
		if (cachedToken) {
			throw new UnauthorizedException();
		}

		const client = new OAuth2Client(this.configService.get<string>('google.clientId'));
		const ticket = await client.verifyIdToken({
			idToken: googleLoginDto.idToken
		});

		const { name, email, picture, sub: googleId, email_verified, hd: organization } = ticket.getPayload();

		if (!email_verified) {
			throw new UnauthorizedException();
		}

		// TODO: google user group validation check
		// provisioning API

		const user = await this.userService.findOneByEmail(email, false);

		if (!user) {
			throw new UnauthorizedException();
		}

		const payload = {
			sub: user.userId,
			email: user.email,
			name: user.name,
			roleCodes: user.roleCodes
		};

		const tokens = await this.getTokens(payload);

		const yearTTL = 365 * 24 * 60 * 60;
		const googleTokenTTL = 25 * 60;

		await this.cacheManager.set(tokens.refresh_token, payload, yearTTL);
		await this.cacheManager.set(user.userId, user, yearTTL);
		await this.cacheManager.set(googleLoginDto.idToken, true, googleTokenTTL);

		return {
			tokens,
			user
		};
	}

	async getGoogleClient(deviceType: string) {
		if (deviceType === DeviceType.WEB) {
			return new OAuth2Client(
				this.configService.get<string>('google.clientId'),
				this.configService.get<string>('google.clientSecret'),
				'postmessage'
			);
		} else if (deviceType === DeviceType.ANDROID) {
			// TODO: wrong method need to fix later
			// return new OAuth2Client(this.configService.get<string>('google.androidClientId'));
			return new OAuth2Client(
				this.configService.get<string>('google.clientId'),
				this.configService.get<string>('google.clientSecret')
			);
		} else if (deviceType === DeviceType.IOS) {
			// TODO: wrong method need to fix later
			// return new OAuth2Client(this.configService.get<string>('google.iosClientId'));
			return new OAuth2Client(
				this.configService.get<string>('google.clientId'),
				this.configService.get<string>('google.clientSecret')
			);
		}

		return new OAuth2Client(
			this.configService.get<string>('google.clientId'),
			this.configService.get<string>('google.clientSecret'),
			'postmessage'
		);
	}

	async googleCodeLogin(googleCodeLoginDto: GoogleCodeLoginDto): Promise<any> {
		const { code, deviceToken, deviceType } = googleCodeLoginDto;

		const oauth2Client = await this.getGoogleClient(deviceType);
		const { tokens } = await oauth2Client.getToken(code);

		const ticket = await oauth2Client.verifyIdToken({
			idToken: tokens.id_token
		});

		const { email, email_verified } = ticket.getPayload();

		if (!email_verified) {
			throw new UnauthorizedException();
		}

		// TODO: google user group validation check
		// provisioning API

		const userByEmail = await this.userService.findOneByEmail(email, false);

		if (!userByEmail) {
			throw new UnauthorizedException();
		}

		const userDevice = await this.userService.findOrCreateUserDevice(userByEmail.userId, deviceToken, deviceType);
		await this.userService.saveUserGoogleToken(userByEmail.userId, tokens.access_token, tokens.refresh_token);

		const user = await this.userService.findOne(userByEmail.userId, false);

		const payload = {
			sub: user.userId,
			deviceId: userDevice.id,
			email: user.email,
			name: user.name,
			roleCodes: user.roleCodes
		};

		const userTokens = await this.getTokens(payload);

		const TTL = 30 * 24 * 60 * 60;

		await this.cacheManager.set(userTokens.refresh_token, payload, TTL);

		return {
			tokens: userTokens,
			googleTokens: tokens,
			user
		};
	}

	async salesforceCodeLogin(salesforceCodeLoginDto: SalesforceCodeLoginDto): Promise<any> {
		const { code, deviceToken, deviceType, codeVerifier } = salesforceCodeLoginDto;

		const tokenData = await this.getSalesforceToken(code, codeVerifier);
		const { access_token, refresh_token } = tokenData;

		const userInfo = await this.getSalesforceUserInfo(access_token);
		// TODO: google user group validation check
		// provisioning API
		const { email } = userInfo;
		const userByEmail = await this.userService.findOneByEmail(email, false);

		if (!userByEmail) {
			throw new UnauthorizedException();
		}

		const userDevice = await this.userService.findOrCreateUserDevice(userByEmail.userId, deviceToken, deviceType);
		await this.userService.saveUserGoogleToken(userByEmail.userId, access_token, refresh_token);

		const user = await this.userService.findOne(userByEmail.userId, false);

		const payload = {
			sub: user.userId,
			deviceId: userDevice.id,
			email: user.email,
			name: user.name,
			roleCodes: user.roleCodes
		};

		const userTokens = await this.getTokens(payload);

		const TTL = 30 * 24 * 60 * 60;

		await this.cacheManager.set(userTokens.refresh_token, payload, TTL);

		return {
			tokens: userTokens,
			salesForceToken: tokenData,
			user
		};
	}

	async refreshGoogleToken(googleRefreshTokenDto: GoogleRefreshTokenDto, userId: string): Promise<any> {
		const oauth2Client = new OAuth2Client(
			this.configService.get<string>('google.clientId'),
			this.configService.get<string>('google.clientSecret'),
			'postmessage'
		);

		oauth2Client.setCredentials({
			refresh_token: googleRefreshTokenDto.token
		});

		const { credentials } = await oauth2Client.refreshAccessToken();
		await this.userService.updateUserGoogleToken(userId, credentials.access_token);
		return {
			googleTokens: credentials
		};
	}

	async getTokens(payload: JwtPayload): Promise<Tokens> {
		const [access_token, refresh_token] = await Promise.all([
			this.jwtService.signAsync(payload, {
				secret: this.configService.get<string>('jwt.accessTokenSecret'),
				expiresIn: this.configService.get<string>('jwt.accessTokenExpiration')
			}),
			this.jwtService.signAsync(payload, {
				secret: this.configService.get<string>('jwt.refreshTokenSecret'),
				expiresIn: this.configService.get<string>('jwt.refreshTokenExpiration')
			})
		]);

		return {
			access_token,
			refresh_token
		};
	}

	async createAccessTokenFromRefreshToken(userId: string, jwtUserData: any): Promise<Tokens> {
		const [user, userRefreshToken] = await Promise.all([
			this.userService.findOne(userId, true),
			this.cacheManager.get(jwtUserData.refreshToken)
		]);

		if (!user) {
			throw new UnauthorizedException();
		}

		if (!userRefreshToken) {
			throw new UnauthorizedException();
		}

		const payload = {
			sub: userId,
			deviceId: jwtUserData.deviceId,
			email: jwtUserData.email,
			name: jwtUserData.name,
			roleCodes: user.roleCodes
		};

		const access_token = this.jwtService.sign(payload, {
			secret: this.configService.get<string>('jwt.accessTokenSecret'),
			expiresIn: this.configService.get<string>('jwt.accessTokenExpiration')
		});

		return {
			access_token,
			refresh_token: jwtUserData.refresh_token
		};
	}

	async logout(tokenDto: TokenDto) {
		const payload = this.parseJwt(tokenDto.token);
		await Promise.all([
			this.cacheManager.del(tokenDto.token),
			this.cacheManager.del(payload.sub),
			this.cacheManager.del(payload.email),
			this.userService.deleteUserGoogleToken(payload.sub)
		]);

		return {
			message: 'Logout successfully.'
		};
	}
}
