import { DataSource } from 'typeorm';
import * as path from 'path';
import * as fs from 'fs';
import { config } from 'dotenv';
// import { Role } from 'src/user/entities/role.entity';

config();

const CreateDataSource = new DataSource({
	type: 'postgres',
	host: process.env.DB_HOST,
	port: +process.env.DB_PORT,
	username: process.env.DB_USERNAME,
	password: process.env.DB_PASSWORD,
	database: process.env.DB_DATABASE,
	// entities: ['src/user/entities/*.entity.ts']
	entities: ['src/**/entities/*.entity{.ts,.js}']
	// entities: [Role]
});

(async () => {
	const db = await CreateDataSource.initialize();
	console.log('--- Db connection established! ---\n');

	// db.query(`select 1`);
	// const usersRolesRepository = db.manager.getRepository('roles');
	// const data = await usersRolesRepository.find();
	// console.log('Repo Data', data);

	const seedersDirectory = path.resolve('src/seeders');
	const files = fs.readdirSync(seedersDirectory);

	for (const file of files) {
		const fullPath = `${seedersDirectory}/${file}`;
		console.log('Full Path', fullPath);

		if (fs.existsSync(fullPath) && fullPath.endsWith('.seeder.ts')) {
			const module = await import(fullPath);
			console.log('Module Path', module);

			for (const key in module) {
				const seeder = module[key];

				if (typeof seeder === 'function') {
					console.log(`✔ Seeding data for "${file.split('.')[0]}" ::: Started!`);
					await seeder(db);
					console.log(`✔ Seeding data for "${file.split('.')[0]}" ::: Complete!\n`);
				}
			}
		}
	}

	await db.destroy();
})();

export { CreateDataSource };
