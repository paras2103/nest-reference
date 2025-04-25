import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';

@Injectable()
export class OktaAuthGuard implements CanActivate {
	canActivate(context: ExecutionContext): boolean {
		const req = context.switchToHttp().getRequest();
		const authHeader = req.headers.authorization;
		return !!authHeader;
	}
}
