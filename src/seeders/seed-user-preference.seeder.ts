let preferences = [
	{
		name: 'Team',
		key: 'team',
		description: 'Team',
		dataType: 'enum',
		allowedValues: ['early', 'growth'],
		defaultValue: 'early'
	}
];

const seeder = async (db) => {
	const preferenceRepo = db.manager.getRepository('preferences');
	const existingPreferences = await preferenceRepo.find();

	if (existingPreferences.length > 0) {
		preferences = preferences.filter((preference) =>
			existingPreferences.every((existingPreference) => !preference.key.toLowerCase().includes(existingPreference.key.toLowerCase()))
		);
	}

	await preferenceRepo.save(preferences.map((preference) => preferenceRepo.create(preference)));
};

export { seeder };
