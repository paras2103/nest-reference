import { Controller, Get, Post, Req, Res, UseGuards, Query, HttpStatus, Headers, Body, HttpException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';

import { Public, GetCurrentUser, GetCurrentUserId } from '../common/decorators';

import { RefreshTokenGuard } from '../common/gaurd';

import { GoogleLoginDto } from './dto/google-login.dto';
import { TokenDto } from './dto/token.dto';
import { GoogleCodeLoginDto } from './dto/google-code-login.dto';
import { GoogleRefreshTokenDto, SalesforceRefreshTokenDto } from './dto/google-refresh-token.dto';
import { SalesforceCodeLoginDto } from './dto/salesforce-code-login.dto';
import { BadRequestError } from 'passport-headerapikey';

@Controller('auth')
export class AuthController {
	constructor(private readonly authService: AuthService) {}

	@Public()
	@Get()
	async auth(@Req() req, @Res() res) {
		res.send('<a href="/auth/google">Authenticate with Google</a>');
	}

	@Public()
	@Get('google/redirect')
	@UseGuards(AuthGuard('google'))
	googleAuthRedirect(@GetCurrentUser() user) {
		return this.authService.googleAuthRedirect(user).catch((error: Error) => {
			throw new HttpException(
				{
					message: 'Unauthorized'
				},
				HttpStatus.UNAUTHORIZED
			);
		});
	}

	@Public()
	@Post('google-login')
	googleLogin(@Body() googleLoginDto: GoogleLoginDto) {
		return this.authService.googleLogin(googleLoginDto).catch((error: Error) => {
			console.log('error: ', error);
			throw new HttpException(
				{
					message: 'Unauthorized'
				},
				HttpStatus.UNAUTHORIZED
			);
		});
	}

	@Public()
	@Post('google/login')
	googleCodeLogin(@Body() googleCodeLoginDto: GoogleCodeLoginDto) {
		return this.authService.googleCodeLogin(googleCodeLoginDto).catch((error: Error) => {
			console.log('error: ', error);
			throw new HttpException(
				{
					message: 'Unauthorized'
				},
				HttpStatus.UNAUTHORIZED
			);
		});
	}

	@Public()
	@Post('salesforce/login')
	salesforceCodeLogin(@Body() salesforceCodeLoginDto: SalesforceCodeLoginDto) {
		return this.authService.salesforceCodeLogin(salesforceCodeLoginDto).catch((error: Error) => {
			console.log('error: ', error);
			throw new HttpException(
				{
					message: 'Unauthorized'
				},
				HttpStatus.UNAUTHORIZED
			);
		});
	}

	@Post('google/token/refresh')
	refreshGoogleToken(@Body() googleRefreshTokenDto: GoogleRefreshTokenDto, @GetCurrentUser() user) {
		return this.authService.refreshGoogleToken(googleRefreshTokenDto, user.userId).catch((error: Error) => {
			console.log('error refreshGoogleToken:', error);
			throw new HttpException(
				{
					message: error.message
				},
				HttpStatus.UNAUTHORIZED
			);
		});
	}

	@Post('salesforce/token/refresh')
	async refreshSalesforceToken(@Body() salesforceRefreshTokenDto: SalesforceRefreshTokenDto, @GetCurrentUser() user) {
		try {
			return await this.authService.refreshSalesforceToken(salesforceRefreshTokenDto, user.userId);
		} catch (error) {
			console.log('error refreshToken:', error);
			throw new HttpException(
				{
					message: error.message
				},
				HttpStatus.UNAUTHORIZED
			);
		}
	}

	@Public()
	@UseGuards(RefreshTokenGuard)
	@Get('token/refresh')
	refresh(@GetCurrentUserId() userId: string, @GetCurrentUser() user) {
		return this.authService.createAccessTokenFromRefreshToken(userId, user);
	}

	@Public()
	// @UseGuards(RefreshTokenGuard)
	@Post('/okta/refresh')
	async oktaRefresh(@Body() { refreshToken }) {
		return this.authService.refreshOktaToken(refreshToken);
	}

	@Get('user-info')
	getUserInfo(@GetCurrentUser() user) {
		return user;
	}

	@Public()
	@Post('logout')
	logout(@Body() tokenDto: TokenDto) {
		return this.authService.logout(tokenDto);
	}

	@Public()
	@Post('okta/logout')
	Oktalogout(@Headers('authorization') authHeader: string) {
		const token = authHeader?.replace('Bearer ', '');
		return this.authService.oktaLogout(token);
	}

	@Public()
	@Get('okta/login')
	@UseGuards(AuthGuard('okta'))
	login() {
		// Initiates the Okta authentication process
		// The actual redirection to Okta is handled by the guard
	}

	@Public()
	@Get('okta/authorization/callback')
	async callback(@Req() req, @Query() query) {
		const { state, code } = query;
		// Validate that the `state` matches the stored one
		if (state !== req.session.state) {
			console.error('State mismatch: Potential CSRF attack');
			throw new BadRequestError('State mismatch: Potential CSRF attack');
		}

		// Proceed with exchanging the code for tokens
		const tokens = await this.authService.handleOktaCallback(code);
		req.session.tokens = tokens;
		console.log('Tokens received:', tokens);
		return tokens;
	}
}

// rjH1^02y+7vm
