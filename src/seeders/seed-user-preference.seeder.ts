let preferences = [
	{
		name: 'Team',
		key: 'team',
		description: 'Team',
		dataType: 'enum',
		allowedValues: ['early', 'growth'],
		defaultValue: "'early'"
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
