import type { Repository } from 'typeorm';
import { Preference } from './entities/preference.entity';
import { InjectRepository } from '@nestjs/typeorm';

export class PreferenceService {
	constructor(
		@InjectRepository(Preference)
		private preferenceRepo: Repository<Preference>
	) {}

	async getAll(): Promise<Preference[]> {
		return await this.preferenceRepo.find({
			select: ['id', 'name', 'key', 'description']
		});
	}
}
