import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

import { UserModule } from '../user/user.module';

import { RedisCacheModule } from '../common/module/redis-cache.module';

import { GoogleStrategy, AccessTokenStrategy, RefreshTokenStrategy } from './strategies';
import { HttpModule } from '@nestjs/axios';
import { SalesforceHelper } from 'src/helpers/salesforce.helper';
import { SlackHelper } from 'src/helpers/slack.helper';
import { PassportModule } from '@nestjs/passport';
import { OktaStrategy } from './strategies/okta.strategy';
import { OktaHelper } from 'src/helpers/okta.helper';
import { OktaJwtStrategy } from './strategies/okta-jwt.strategy';
import { RefreshTokenGuard } from 'src/common/gaurd';

@Module({
	imports: [JwtModule.register({}), UserModule, RedisCacheModule, HttpModule, PassportModule],
	exports: [AuthService],
	controllers: [AuthController],
	providers: [AuthService, GoogleStrategy, OktaJwtStrategy, RefreshTokenGuard, SalesforceHelper, SlackHelper, OktaHelper, OktaStrategy]
})
export class AuthModule {}
