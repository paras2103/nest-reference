import { Preference } from './../user/entities/preference.entity';
let preferences = [
	{
		name: 'Entry',
		key: 'entry_team',
		description: 'Entry Team',
		dataType: 'varchar'
	},
	{
		name: 'Growth',
		key: 'growth_team',
		description: 'Growth Team',
		dataType: 'varchar'
	}
];

const seeder = async (db) => {
	const preferenceRepo = db.manager.getRepository('preferences');
	const existingRoles = await preferenceRepo.find();

	if (existingRoles.length > 0) {
		preferences = preferences.filter((role) =>
			existingRoles.every((existingRole) => !role.key.toLowerCase().includes(existingRole.key.toLowerCase()))
		);
	}

	await preferenceRepo.save(preferences.map((role) => preferenceRepo.create(role)));
};

export { seeder };
