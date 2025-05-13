import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import * as jwksRsa from 'jwks-rsa';
import { UserService } from 'src/user/user.service';

@Injectable()
export class OktaJwtStrategy extends PassportStrategy(Strategy, 'jwt') {
	private readonly logger = new Logger(OktaJwtStrategy.name);
	constructor(private readonly userService: UserService) {
		super({
			// Dynamically fetch Okta's public keys using JWKS
			secretOrKeyProvider: jwksRsa.passportJwtSecret({
				cache: true,
				rateLimit: true,
				jwksRequestsPerMinute: 50,
				jwksUri: `${process.env.OKTA_ISSUER}/v1/keys`
			}),
			jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
			issuer: process.env.NODE_ENV === 'production' ? process.env.OKTA_DOMAIN : process.env.OKTA_ISSUER,
			algorithms: ['RS256']
		});
	}

	async validate(payload: any) {
		const user = await this.userService.findOneByEmail(payload.sub, false);
		if (!user) throw new UnauthorizedException('Invalid access token.');
		return user;
	}
}
