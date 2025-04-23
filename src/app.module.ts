import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { HealthController } from './health/health.controller';

import { AuthModule } from './auth/auth.module';
import { ResponseTransformInterceptor } from './common/interceptor/response-transform.interceptor';
import { LoggerMiddleware } from './common/middleware/logger.middleware';
import { UserModule } from './user/user.module';

import configuration from './config/configuration';

import { APP_GUARD } from '@nestjs/core';
// import { AccessTokenGuard } from './common/gaurd/access-token.guard';
import { OktaAccessTokenGuard } from './common/gaurd/okta-access-token.guard';

import { config } from '../ormconfig';
import { RedisCacheModule } from './common/module/redis-cache.module';
import { PreferenceModule } from './preference/preference.module';
import { OktaJwtStrategy } from './auth/strategies/okta-jwt.strategy';

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			cache: true,
			load: [configuration]
			// envFilePath: [`.env.${process.env.STAGE}`],
		}),
		TypeOrmModule.forRoot(config),
		AuthModule,
		UserModule,
		PreferenceModule,
		RedisCacheModule
	],

	controllers: [HealthController],
	providers: [
		{
			provide: APP_INTERCEPTOR,
			useClass: ResponseTransformInterceptor
		},
		// {
		// 	provide: APP_GUARD,
		// 	useClass: AccessTokenGuard
		// }
		{
			provide: APP_GUARD,
			useClass: OktaAccessTokenGuard
		}
	]
})
export class AppModule implements NestModule {
	configure(consumer: MiddlewareConsumer) {
		consumer.apply(LoggerMiddleware).forRoutes('*');
	}
}
