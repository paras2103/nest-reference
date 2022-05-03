import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { ConfigService } from '@nestjs/config';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

import { UserModule } from '../user/user.module';

import { RedisCacheModule } from '../common/module/redis-cache.module';

import { GoogleStrategy, AccessTokenStrategy, RefreshTokenStrategy } from './strategies';

@Module({
	imports: [JwtModule.register({}), UserModule, RedisCacheModule],
	exports: [AuthService],
	controllers: [AuthController],
	providers: [AuthService, GoogleStrategy, AccessTokenStrategy, RefreshTokenStrategy]
})
export class AuthModule {}
