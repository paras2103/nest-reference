let roles = [
	{
		roleKey: 'JARVIS_IM',
		roleCode: 1004,
		roleTitle: 'Jarvis Im',
		archive: false
	},
	{
		roleKey: 'JARVIS_ANALYST',
		roleCode: 1005,
		roleTitle: 'Jarvis Analyst',
		archive: false
	}
];

const seeder = async (db) => {
	const rolesRepository = db.manager.getRepository('roles');
	const existingRoles = await rolesRepository.find();

	if (existingRoles.length > 0) {
		roles = roles.filter((role) =>
			existingRoles.every((existingRole) => !role.roleTitle.toLowerCase().includes(existingRole.roleTitle.toLowerCase()))
		);
	}

	await rolesRepository.save(roles.map((role) => rolesRepository.create(role)));
};

export { seeder };
