import { config } from 'dotenv';
import { complete, desc, task } from 'jake';
import { Client } from 'pg';
import { dataSource } from './ormconfig';
import { UserRoleMapping } from 'src/user/entities/user-role-mapping.entity';
import * as uuid from 'uuid';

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
	await sourceClient.connect();

	try {
		await dataSource.initialize();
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

desc('Mapping users to IM and analyst roles');
task('mapping_users_to_im_and_analyst_roles', { async: true }, async () => {
	await config();
	const sourceConfig = {
		user: process.env.DB_USERNAME,
		host: process.env.DB_HOST,
		database: process.env.DB_DATABASE,
		password: process.env.DB_PASSWORD,
		port: 5432,
		entities: ['src/**/entities/*.entity{.ts,.js}']
	};

	const sourceClient = new Client(sourceConfig);

	await sourceClient.connect();
	await dataSource.initialize();
	try {
		await dataSource.transaction(async (manager) => {
			const imEmails = ['pagarwal@accel.com', 'rohit@gkmit.co', 'paras@gkmit.co', 'rishikesh@gkmit.co'];

			//const query = `select u.id from users u where u.email not in ('pagarwal@accel.com', 'rohit@gkmit.co', 'paras@gkmit.co', 'rishikesh@gkmit.co')`;
			const query = `select * from users u`;
			const k = await sourceClient.query(query);
			// console.log(data);
			const data = k.rows;
			const IMdata = data.filter((item) => imEmails.includes(item.email)).map((k) => k.id);
			console.log('IMAP DATA', IMdata);
			const analystData = data.filter((item) => !imEmails.includes(item.email)).map((l) => l.id);
			// console.log('IM data', IMdata);

			// console.log('Analyst Data', analystData);

			const roleQuery = `select r.id,r.role_key from roles r where role_code in ('1004','1005')`;
			const m = await sourceClient.query(roleQuery);
			const rolesId = m.rows;
			console.log('Roles Id ', rolesId);

			const masterId = rolesId.find((role) => role.role_key === 'MASTER').id;
			// console.log('Master Id', masterId);

			function formatDate(date) {
				const year = date.getFullYear();
				const month = String(date.getMonth() + 1).padStart(2, '0');
				const day = String(date.getDate()).padStart(2, '0');
				const hours = String(date.getHours()).padStart(2, '0');
				const minutes = String(date.getMinutes()).padStart(2, '0');
				const seconds = String(date.getSeconds()).padStart(2, '0');
				const milliseconds = String(date.getMilliseconds()).padStart(3, '0');

				const timezoneOffset = -date.getTimezoneOffset();
				const timezoneOffsetHours = Math.floor(timezoneOffset / 60);
				const timezoneOffsetMinutes = Math.abs(timezoneOffset % 60);

				const formattedDate = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${milliseconds} ${
					timezoneOffsetHours < 0 ? '-' : '+'
				}${String(Math.abs(timezoneOffsetHours)).padStart(2, '0')}${String(timezoneOffsetMinutes).padStart(2, '0')}`;

				return formattedDate;
			}

			const imInsertDatas = IMdata.map((im) => {
				return {
					id: uuid.v4(),
					user_id: im,
					role_id: masterId,
					created_at: formatDate(new Date()),
					updated_at: formatDate(new Date())
				};
			});

			imInsertDatas.map(async (imData) => {
				const saveData = await manager.save(UserRoleMapping, {});
				if (imData) {
					const { user_id, role_id } = imData;
				}
			});

			// for (const imData of imInsertDatas) {
			// 	const userRoleMapping = new UserRoleMapping();
			// 	userRoleMapping.roleId = imData.role_id;
			// 	userRoleMapping.userId = imData.user_id;
			// 	manager.save(UserRoleMapping, userRoleMapping);
			// 	// const query = `INSERT INTO user_role_mapping (id,user_id,role_id,created_at,updated_at,archive,deleted_at) VALUES ('${imData.id}','${imData.user_id}','${imData.role_id}','${imData.created_at}','${imData.updated_at}',false,null)`;

			// 	// const data = await manager.query(query);
			// }

			await sourceClient.end();
			await dataSource.destroy();
			complete();
		});
	} catch (error) {
		console.log(error);
	}
});
