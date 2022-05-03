import { CACHE_MANAGER, Inject, Injectable } from '@nestjs/common';
import { Cache } from 'cache-manager';

@Injectable()
export class RedisCacheService {
	constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) {}

	async get(key): Promise<any> {
		return this.cache.get(key);
	}

	async set(key, value, timeout = 0) {
		if (timeout) {
			return this.cache.set(key, value, { ttl: timeout });
		} else {
			return this.cache.set(key, value);
		}
	}

	async reset() {
		return this.cache.reset();
	}

	async del(key) {
		return this.cache.del(key);
	}
}
