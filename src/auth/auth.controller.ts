import { Controller, Get, Req, Res, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';

import { Public, GetCurrentUser, GetCurrentUserId } from '../common/decorators';

import { RefreshTokenGuard } from '../common/gaurd';

@Controller('auth')
export class AuthController {
	constructor(private readonly authService: AuthService) {}

	@Public()
	@Get()
	async auth(@Req() req, @Res() res) {
		res.send('<a href="/auth/google">Authenticate with Google</a>');
	}

	@Public()
	@Get('google')
	@UseGuards(AuthGuard('google'))
	async googleAuth() {}

	@Public()
	@Get('google/redirect')
	@UseGuards(AuthGuard('google'))
	googleAuthRedirect(@GetCurrentUser() user) {
		return this.authService.googleLogin(user);
	}

	@Public()
	@UseGuards(RefreshTokenGuard)
	@Get('token/refresh')
	refresh(@GetCurrentUserId() userId: string, @GetCurrentUser() user) {
		return this.authService.createAccessTokenFromRefreshToken(userId, user);
	}

	@Get('user-info')
	getUserInfo(@GetCurrentUser() user) {
		return user;
	}
}
