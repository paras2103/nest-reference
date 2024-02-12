import { config } from 'dotenv';
import { complete, desc, task } from 'jake';
import { Client } from 'pg';
import { dataSource } from './ormconfig';

config();

desc('Migrate data from source to destination database');
task('migrate_data', { async: true }, async () => {
	// central database
	const sourceConfig = {
		user: process.env.DB_CENTRAL_USERNAME,
		host: process.env.DB_CENTRAL_HOST,
		database: process.env.DB_CENTRAL_DATABASE,
		password: process.env.DB_CENTRAL_PASSWORD,
		port: 5432
	};

	const sourceClient = new Client(sourceConfig);

	await dataSource.initialize();

	try {
		await sourceClient.connect();

		await dataSource.transaction(async (manager) => {
			const tables = ['users', 'roles', 'user_role_mapping', 'user_google_token', 'user_device', 'reportee', 'report_reportee'];

			for (const tableName of tables) {
				const query = `SELECT * FROM ${tableName}`;

				const result = JSON.parse(JSON.stringify((await sourceClient.query(query)).rows));

				// Extract column names dynamically
				const columns = Object.keys(result[0]);

				// Prepare the INSERT query
				const insertQuery = `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES`;

				// Build the VALUES part of the query
				const values = result.map(
					(row) =>
						`(${columns
							.map(
								(column) =>
									`${row[column] === null ? null : typeof row[column] === 'boolean' ? row[column] : `'${row[column]}'`}`
							)
							.join(', ')})`
				);

				await manager.query(`TRUNCATE TABLE ${tableName} RESTART IDENTITY CASCADE`);
				await manager.query(`${insertQuery} ${values.join(', ')}`);
			}
		});

		console.log('Migration successful. Committing transaction.');
		await sourceClient.end();
		await dataSource.destroy();
		complete();
	} catch (error) {
		console.error(`Error migrating data: ${error.message}`);
		console.log('Rolling back transaction.');
		await dataSource.query('ROLLBACK');
	}
});
