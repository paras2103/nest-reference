import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

import { OAuth2Client } from 'google-auth-library';

import { UserService } from '../user/user.service';
import { RedisCacheService } from '../common/service/redis-cache.service';

import { JwtPayload, Tokens } from './types';

import { GoogleLoginDto } from './dto/google-login.dto';

@Injectable()
export class AuthService {
	constructor(
		private configService: ConfigService,
		private jwtService: JwtService,
		private readonly userService: UserService,
		private readonly cacheManager: RedisCacheService
	) {}

	async googleAuthRedirect(user: any) {
		const payload = {
			sub: user.userId,
			email: user.email,
			name: user.name
		};

		const tokens = await this.getTokens(payload);

		let yearTTL = 365 * 24 * 60 * 60;
		await this.cacheManager.set(tokens.refresh_token, payload, yearTTL);
		await this.cacheManager.set(user.userId, user, yearTTL);

		return {
			tokens,
			user
		};
	}

	async googleLogin(googleLoginDto: GoogleLoginDto) {
		let cachedToken = await this.cacheManager.get(googleLoginDto.idToken);
		if (cachedToken) {
			throw new UnauthorizedException();
		}

		let client = new OAuth2Client(this.configService.get<string>('google.clientId'));
		const ticket = await client.verifyIdToken({
			idToken: googleLoginDto.idToken
		});

		let { name, email, picture, sub: googleId, email_verified, hd: organization } = ticket.getPayload();

		if (!email_verified) {
			throw new UnauthorizedException();
		}

		// TODO: google user group validation check
		// provisioning API

		let user = await this.userService.findOneByEmail(email);

		if (!user) {
			let userObj = {
				name,
				email,
				organization,
				source: 'google',
				googleId,
				imageUrl: picture
			};

			const newUser = await this.userService.create(userObj);
			user = newUser.user;
		}

		const payload = {
			sub: user.userId,
			email: user.email,
			name: user.name
		};

		const tokens = await this.getTokens(payload);

		let yearTTL = 365 * 24 * 60 * 60;
		let googleTokenTTL = 25 * 60;

		await this.cacheManager.set(tokens.refresh_token, payload, yearTTL);
		await this.cacheManager.set(user.userId, user, yearTTL);
		await this.cacheManager.set(googleLoginDto.idToken, true, googleTokenTTL);

		return {
			tokens,
			user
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
			this.userService.findOne(userId),
			this.cacheManager.get(jwtUserData.refreshToken)
		]);

		if (!user) {
			throw new UnauthorizedException();
		}

		if (!userRefreshToken) {
			throw new UnauthorizedException();
		}

		let payload = {
			sub: userId,
			email: jwtUserData.email,
			name: jwtUserData.name
		};

		let access_token = this.jwtService.sign(payload, {
			secret: this.configService.get<string>('jwt.accessTokenSecret'),
			expiresIn: this.configService.get<string>('jwt.accessTokenExpiration')
		});

		return {
			access_token,
			refresh_token: jwtUserData.refresh_token
		};
	}
}
