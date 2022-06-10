import { Controller, Get } from '@nestjs/common';
import { HealthCheck } from '@nestjs/terminus';

import { Public } from '../common/decorators';

@Controller('health')
export class HealthController {
	@Public()
	@Get()
	@HealthCheck()
	check() {
		return {
			message: 'OK OK'
		};
	}
}
