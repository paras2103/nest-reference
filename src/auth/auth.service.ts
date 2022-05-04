import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

import { UserService } from '../user/user.service';
import { RedisCacheService } from '../common/service/redis-cache.service';

import { JwtPayload, Tokens } from './types';

@Injectable()
export class AuthService {
	constructor(
		private configService: ConfigService,
		private jwtService: JwtService,
		private readonly userService: UserService,
		private readonly cacheManager: RedisCacheService
	) {}

	async googleLogin(user: any) {
		const payload = {
			sub: user.userId,
			email: user.email,
			name: user.name
		};

		const tokens = await this.getTokens(payload);

		await this.cacheManager.set(tokens.refresh_token, payload, 365 * 24 * 60 * 60);
		await this.cacheManager.set(user.userId, user, 365 * 24 * 60 * 60);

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

		if (!user && !user.archive) {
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
