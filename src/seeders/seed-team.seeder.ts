let teams = [
	{
		name: 'US',
		code: 'us'
	},
	{
		name: 'UK',
		code: 'uk'
	},
	{
		name: 'India',
		code: 'in'
	}
];

const seeder = async (db) => {
	const teamRepo = db.manager.getRepository('teams');
	const existingTeams = await teamRepo.find();

	if (existingTeams.length > 0) {
		teams = teams.filter((team) =>
			existingTeams.every((existingTeam) => !team.code.toLowerCase().includes(existingTeam.code.toLowerCase()))
		);
	}

	await teamRepo.save(teams.map((team) => teamRepo.create(team)));
};

export { seeder };
