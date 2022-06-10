import { CacheModule, Module } from '@nestjs/common';
import { RedisCacheService } from '../service/redis-cache.service';
import { ConfigService } from '@nestjs/config';
import * as redisStore from 'cache-manager-redis-store';

@Module({
	imports: [
		CacheModule.registerAsync({
			inject: [ConfigService],
			useFactory: async (configService: ConfigService) => ({
				store: redisStore,
				host: configService.get('redis.host'),
				port: configService.get('redis.port'),
				ttl: configService.get('redis.ttl')
			})
		})
	],
	providers: [RedisCacheService],
	exports: [RedisCacheService]
})
export class RedisCacheModule {}
