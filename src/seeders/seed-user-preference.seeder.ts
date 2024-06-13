let preferences = [
	{
		name: 'User Team',
		key: 'user_team',
		description: 'User team (for filtering purposes).',
		dataType: 'enum',
		allowedValues: ['entry', 'growth'],
		defaultValue: "'entry'"
	}
];

const seeder = async (db) => {
	const preferenceRepo = db.manager.getRepository('preferences');
	const existingRoles = await preferenceRepo.find();

	if (existingRoles.length > 0) {
		preferences = preferences.filter((role) =>
			existingRoles.every((existingRole) => !role.key.toLowerCase().includes(existingRole.preferenceKey.toLowerCase()))
		);
	}

	await preferenceRepo.save(preferences.map((role) => preferenceRepo.create(role)));
};

export { seeder };
