import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-oauth2';
import { Injectable } from '@nestjs/common';
import * as uuid from 'uuid';
import * as url from 'url';

@Injectable()
export class OktaStrategy extends PassportStrategy(Strategy, 'okta') {
	constructor() {
		super({
			authorizationURL: `${process.env.OKTA_ISSUER}/v1/authorize`,
			tokenURL: `${process.env.OKTA_ISSUER}/v1/token`,
			clientID: process.env.OKTA_CLIENT_ID,
			clientSecret: process.env.OKTA_CLIENT_SECRET,
			callbackURL: process.env.OKTA_REDIRECT_URI,
			scope: ['openid', 'profile', 'email', 'offline_access']
		});
	}

	// Overriding the authenticate method to handle the state
	authenticate(req, options) {
		const state = uuid.v4();
		req.session.state = state;
		console.log('Generated state:', state);
		const authURL = `${process.env.OKTA_ISSUER}/v1/authorize?response_type=code&client_id=${process.env.OKTA_CLIENT_ID}&redirect_uri=${process.env.OKTA_REDIRECT_URI}&scope=openid%20profile%20email%20offline_access&state=${state}`;

		this.redirect(authURL);
	}

	async validate(accessToken: string, refreshToken: string, profile: any, done: (error: any, user?: any) => void) {
		console.log('Received access token:', accessToken);
		console.log('Received profile:', profile);
		done(null, { accessToken, refreshToken, profile });
	}
}
