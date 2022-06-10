import * as dotenv from 'dotenv';
dotenv.config();

import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';

const config: PostgresConnectionOptions = {
	type: process.env.DB_TYPE as any,
	host: process.env.DB_HOST,
	port: parseInt(process.env.DB_PORT, 10) || 5432,
	username: process.env.DB_USERNAME,
	password: process.env.DB_PASSWORD,
	database: process.env.DB_DATABSE,
	entities: ['dist/**/*.entity.js'],
	migrations: ['dist/src/migrations/*.js'],
	cli: {
		migrationsDir: 'src/migrations'
	}
};

export default config;
