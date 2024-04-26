let roles = [
	{
		role_key: 'MASTER',
		role_code: 1004,
		role_title: 'Feedback Provider',
		archive: false
	},
	{
		role_key: 'SLAVE',
		role_code: 1005,
		role_title: 'Feedback Consumer',
		archive: false
	}
];

const seeder = async (db) => {
	try {
		const usersRolesRepository = db.manager.getRepository('Role');

		const existingRoles = await usersRolesRepository.find();
		console.log('Existing Roles', existingRoles);

		if (existingRoles.length > 0) {
			// roles = roles.filter((role) => existingRoles.every((existing) => existing.role_code === role.role_code));
			roles = roles.filter((role) => existingRoles.map((existingRole) => existingRole.roleCode === role.role_code));
		}

		// console.log('Roles', roles);

		roles.map(async (role) => {
			console.log('Roles seeding', role);
			await usersRolesRepository.save(role);
		});
	} catch (error) {
		console.log(error);
	}

	// roles.map((role) => console.log(role));

	// const wa = await usersRolesRepository.manager.save(roles);
	// console.log(wa);
};

module.exports = { seeder };

// e seeder;
