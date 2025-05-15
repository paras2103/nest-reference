import { Controller, Get, Post, Req, Res, UseGuards, Query, HttpStatus, Headers, Body, HttpException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';

import { Public, GetCurrentUser, GetCurrentUserId } from '../common/decorators';

import { RefreshTokenGuard } from '../common/gaurd';

import { GoogleLoginDto } from './dto/google-login.dto';
import { OktaTokenDto, TokenDto } from './dto/token.dto';
import { GoogleCodeLoginDto } from './dto/google-code-login.dto';
import { GoogleRefreshTokenDto, OktaRefreshTokenDto, SalesforceRefreshTokenDto } from './dto/google-refresh-token.dto';
import { SalesforceCodeLoginDto } from './dto/salesforce-code-login.dto';
import { BadRequestError } from 'passport-headerapikey';
import { OktaRefreshTokenGuard } from 'src/common/gaurd/okta-refresh-token.guard';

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
	@UseGuards(OktaRefreshTokenGuard)
	@Post('/okta/token/refresh')
	async oktaRefresh(@Body() oktaRefreshTokenDto: OktaRefreshTokenDto) {
		return this.authService.refreshOktaToken(oktaRefreshTokenDto.token);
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

	@Post('okta/logout')
	oktaLogout(@Body() tokenDto: OktaTokenDto) {
		const accessToken = tokenDto.token;
		return this.authService.oktaLogout({ accessToken, salesforceTokenId: tokenDto.salesforceTokenId });
	}

	@Public()
	@Get('okta/login')
	async login(@Req() req) {
		if (!req.query.redirectUri) {
			throw new HttpException('Redirect Uri is required', HttpStatus.BAD_REQUEST);
		}

		const authUrl = await this.authService.getOktaAuthUrl(req);
		return { authUrl };
	}

	@Public()
	@Get('okta/authorization/callback')
	async callback(@Req() req, @Query() query) {
		const { code, redirectUri } = query;
		// Proceed with exchanging the code for tokens
		const tokens = await this.authService.handleOktaCallback(code, redirectUri);
		req.session.tokens = tokens;
		return tokens;
	}

	@Get('okta/salesforce/refresh/token')
	async refreshSalesforceTokenByOktaToken(@Req() req) {
		const accessToken = req.headers['authorization'].split('Bearer ');
		const tokens = await this.authService.refreshSalesforceTokenByOktaToken(accessToken[1]);
		return tokens;
	}

	@Public()
	@UseGuards(AuthGuard('api-key'))
	@Get('salesforce/token')
	async getSalesforceCredByEmail(@Query('email') email: string) {
		return this.authService.getSalesforceCredByEmail(email);
	}
}
