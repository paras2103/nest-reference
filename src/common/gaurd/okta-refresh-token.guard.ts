import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class OktaRefreshTokenGuard implements CanActivate {
	canActivate(context: ExecutionContext): boolean {
		const request = context.switchToHttp().getRequest();
		const refreshToken = request.body?.token;

		if (!refreshToken) {
			throw new UnauthorizedException('Refresh token not found in request body');
		}

		return true;
	}
}
