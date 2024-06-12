import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Public } from 'src/common/decorators';
import { PreferenceService } from './preference.service';

@Controller('preference')
export class PreferenceController {
	constructor(private readonly preferenceService: PreferenceService) {}

	@Public()
	@UseGuards(AuthGuard('jwt'))
	@Get()
	getUserPreferenceOptions() {
		return this.preferenceService.getAll();
	}
}
