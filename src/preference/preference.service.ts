import type { Repository } from 'typeorm';
import { Preference } from './entities/preference.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';

@Injectable()
export class PreferenceService {
	constructor(
		@InjectRepository(Preference)
		private preferenceRepo: Repository<Preference>
	) {}

	async getAll(): Promise<Preference[]> {
		return await this.preferenceRepo.find({
			select: ['key', 'name', 'description', 'dataType', 'allowedValues', 'defaultValue']
		});
	}
	validate(dbPreferences: Record<string, Preference>, userPreferences: [string, string | boolean][]) {
		const errorMessages = {};
		for (const [key, value] of userPreferences) {
			if (!dbPreferences[key]) {
				errorMessages[key] = `${key} is invalid key`;
				continue;
			}
			const preferences = dbPreferences[key];

			switch (preferences?.dataType) {
				case 'enum': {
					if (preferences.allowedValues && !preferences.allowedValues?.includes(value as string)) {
						const message = `Allowed values are: ${preferences?.allowedValues}`;
						errorMessages[key] = message;
					}
					break;
				}
				case 'boolean': {
					const normalized = String(value).toLowerCase();
					if (!['true', 'false'].includes(normalized)) {
						errorMessages[key] = 'Allowed values are: true, false';
					}
					break;
				}
				default:
					if (typeof value !== 'string') {
						const message = `Invalid value type`;
						errorMessages[key] = message;
						break;
					}
					if (preferences.allowedValues && !preferences.allowedValues?.includes(value) && preferences?.defaultValue !== value) {
						const message = `Allowed values are: ${preferences?.allowedValues} ${
							preferences.defaultValue ? `, ${preferences.defaultValue}` : ''
						}`;
						errorMessages[key] = message;
					}
					break;
			}
		}
		return errorMessages;
	}
}
