import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';

import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';

import { UserService } from './../../user/user.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
	constructor(configService: ConfigService, private readonly userService: UserService) {
		super({
			clientID: configService.get('google.clientId'),
			clientSecret: configService.get('google.clientSecret'),
			callbackURL: configService.get('google.callbackUrl'),
			passReqToCallback: true,
			scope: ['email', 'profile']
		});
	}

	async validate(request: Request, accessToken: string, refreshToken: string, profile: any, done: VerifyCallback): Promise<any> {
		console.log('accessToken: ', accessToken);
		console.log('refreshToken: ', refreshToken);
		const { emails, id: googleId, displayName: name, photos, mobile, designation } = profile;
		const email = emails[0].value;
		const imageUrl = photos[0].value;

		// TODO: google user group validation check
		// provisioning API

		const user = await this.userService.findOneByEmail(email, false);
		if (!user) {
			const userObj = {
				googleId,
				email,
				name,
				imageUrl,
				mobile,
				designation,
				linkedin_url: '',
				affinity_api_key: ''
			};

			const newUser = await this.userService.create(userObj);
			done(null, newUser.user);
		} else {
			done(null, user);
		}
	}
}
