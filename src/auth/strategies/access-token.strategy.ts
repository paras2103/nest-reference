import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { ConfigService } from '@nestjs/config';
import { UserService } from '../../user/user.service';
import { RedisCacheService } from '../../common/service/redis-cache.service';

import { JwtPayload } from '../types';

@Injectable()
export class AccessTokenStrategy extends PassportStrategy(Strategy) {
	constructor(configService: ConfigService, private userService: UserService, private readonly cacheManager: RedisCacheService) {
		super({
			jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
			ignoreExpiration: false,
			secretOrKey: configService.get('jwt.accessTokenSecret')
		});
	}

	async validate(payload: JwtPayload) {
		const { sub: userId } = payload;

		let cacheUser = await this.cacheManager.get(userId);

		if (cacheUser) {
			return cacheUser;
		} else {
			const user = await this.userService.findOne(userId);
			if (!user) {
				throw new UnauthorizedException();
			}

			return user;
		}
	}
}
