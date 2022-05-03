import { Injectable } from '@nestjs/common';
import { TypeOrmOptionsFactory, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class DatabseConfigService implements TypeOrmOptionsFactory {
	constructor(private configService: ConfigService) {}

	createTypeOrmOptions(): TypeOrmModuleOptions {
		const dbConfig = this.configService.get('database');

		return {
			...dbConfig,
			synchronize: true,
			logging: false,
			entities: ['dist/**/*.entity.js']
			// migrations: ['dist/**/migrations/*.js']
			// entities: getMetadataArgsStorage().tables.map((tbl) => tbl.target)
		};
	}
}
