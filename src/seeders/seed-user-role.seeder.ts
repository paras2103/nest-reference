let roles = [
	{
		roleKey: 'JARVIS_IM',
		roleCode: 1004,
		roleTitle: 'Feedback_Provider',
		archive: false
	},
	{
		roleKey: 'JARVIS_ANALYST',
		roleCode: 1005,
		roleTitle: 'Feedback_Consumer',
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

	for (const role of roles) {
		const createdRoles = rolesRepository.create(role);
		await rolesRepository.save(createdRoles);
	}
};

export { seeder };
