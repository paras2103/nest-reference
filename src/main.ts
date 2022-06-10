import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import * as compression from 'compression';

import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filter/all-exceptions.filter';

async function bootstrap() {
	const app = await NestFactory.create(AppModule);
	const configService: any = app.get(ConfigService);
	const port = configService.get('app.port');

	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true
		})
	);

	app.enableCors();

	app.useGlobalFilters(new AllExceptionsFilter());

	app.use(compression());

	await app.listen(port);
}
bootstrap();
