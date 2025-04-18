import { DataSource } from 'typeorm';

export const seeder = async (dataSource: DataSource) => {
	const userRepo = dataSource.getRepository('users');
	const teamRepo = dataSource.getRepository('teams');
	const mappingRepo = dataSource.getRepository('user_team_mapping');

	const users = await userRepo.find();
	const defaultTeam = await teamRepo.findOneBy({ code: 'in' });
	if (!defaultTeam) {
		console.error('❌ Default team not found.');
		return;
	}

	for (const user of users) {
		const hasMapping = await mappingRepo.exist({
			where: {
				userId: user.id
			}
		});

		if (!hasMapping) {
			const mapping = mappingRepo.create({
				userId: user.id,
				teamId: defaultTeam.id
			});

			await mappingRepo.save(mapping);
			console.log(`✅ Assigned default team to user ${user.email}`);
		} else {
			console.log(`⏩ User ${user.email} already has a team`);
		}
	}
};
