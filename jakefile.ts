import { config } from 'dotenv';
import { complete, desc, task } from 'jake';
import { Client } from 'pg';
import { dataSource } from './ormconfig';
import { UserRoleMapping } from './src/user/entities/user-role-mapping.entity';
import * as uuid from 'uuid';
import { In, IsNull, Not } from 'typeorm';
import { all } from 'axios';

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

	const db = await dataSource.initialize();
	try {
		await db.transaction(async (manager) => {
			const imEmails = [
				'mshah@accel.com',
				'rananth@accel.com',
				'pagarwal@accel.com',
				'rparekh@accel.com',
				'subrata@accel.com',
				'prashanth@accel.com',
				'mahendran@accel.com',
				'dinesh@accel.com',
				'abhinav@accel.com',
				'prayank@accel.com',
				'barath@accel.com',
				'shekhar@accel.com',
				'anand@accel.com',
				'dev@gkmit.co',
				'rishikesh@gkmit.co',
				'paras@gkmit.co',
				'rohit@gkmit.co'
			];

			const query = `select * from users u`;
			const userData = await db.manager.query(query);

			const IMdata = userData.filter((item) => imEmails.includes(item.email)).map((k) => k.id);

			const analystData = userData.filter((item) => !imEmails.includes(item.email)).map((l) => l.id);

			const roleQuery = `select r.id,r.role_key from roles r where role_code in ('1004','1005')`;
			const rolesData = await db.manager.query(roleQuery);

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

				const formattedDate = `${year}-${month}-${day}T${hours}:${minutes}:${seconds}.${milliseconds}${
					timezoneOffsetHours < 0 ? '-' : '+'
				}${String(Math.abs(timezoneOffsetHours)).padStart(2, '0')}:${String(timezoneOffsetMinutes).padStart(2, '0')}`;

				return formattedDate;
			}

			const imId = rolesData.find((role) => role.role_key === 'JARVIS_IM');

			const formatedIMdata = IMdata.map((im) => {
				return {
					id: uuid.v4(),
					userId: im,
					roleId: imId.id,
					archive: false,
					createdAt: `${formatDate(new Date())}`,
					updatedAt: `${formatDate(new Date())}`
				};
			});

			const usersRolesRepository = db.manager.getRepository('user_role_mapping');

			await usersRolesRepository.save(formatedIMdata.map((im) => usersRolesRepository.create(im)));

			const analystId = rolesData.find((role) => role.role_key === 'JARVIS_ANALYST');

			const formatedAnanlystData = analystData.map((analystData) => {
				return {
					id: uuid.v4(),
					userId: analystData,
					roleId: analystId.id,
					archive: false,
					createdAt: `${formatDate(new Date())}`,
					updatedAt: `${formatDate(new Date())}`
				};
			});

			await usersRolesRepository.save(formatedAnanlystData.map((analyst) => usersRolesRepository.create(analyst)));

			complete();
		});
	} catch (error) {
		console.log(error);
	}
});

desc('Mapping_user_hierarchy');
task('mapping_user_hierarchy', { async: true }, async () => {
	await config();

	const db = await dataSource.initialize();
	try {
		const query = `select * from users u`;
		const users = await db.manager.query(query);
		const hierarchyEmails = {
			imHierarchy: [
				'subrata@accel.com',
				'mahendran@accel.com',
				'prashanth@accel.com',
				'anand@accel.com',
				'shekhar@accel.com',
				'dinesh@accel.com',
				'prayank@accel.com',
				'barath@accel.com',
				'abhinav@accel.com',
				'rparekh@accel.com',
				'pagarwal@accel.com',
				'rananth@accel.com',
				'mshah@accel.com',
				'rgarg@accel.com',
				'ssingh@accel.com',
				'aprasad@accel.com'
			],
			analystHierarchy: [
				'arai@accel.com',
				'rganapathy@accel.com',
				'asaxena@accel.com',
				'tjagani@accel.com',
				'yanugrah@accel.com',
				'ssharma@accel.com',
				'skhatri@accel.com',
				'pgoenka@accel.com',
				'ywadhwa@accel.com',
				'cjain@accel.com',
				'emalhotra@accel.com',
				'vananthakrishnan@accel.com',
				'rrebala@accel.com',
				'rgupta@accel.com'
			]
		};

		for (const key in hierarchyEmails) {
			for (const objKey in hierarchyEmails[key]) {
				const email = hierarchyEmails[key][objKey];
				const user = users.find((u) => u.email === email);
				if (user) {
					const updateQuery = `UPDATE users SET hierarchy = $1 WHERE email = $2`;
					await db.manager.query(updateQuery, [+objKey + 1, email]);
				} else {
					console.log(`User with email ${email} not found`);
				}
			}
		}
	} catch (error) {
		console.log(error);
	} finally {
		await db.destroy();
	}
});

desc('Remove_hierarchy');
task('remove_hierarchy', { async: true }, async () => {
	await config();
	const db = await dataSource.initialize();
	try {
		await db
			.createQueryBuilder()
			.update('users')
			.set({ ['hierarchy']: 0 })
			.execute();
	} catch (e) {
		console.log(e);
	}
});

desc('im and analyst mapping as report reportee');
task('create_im_analyst_mapping_report_reportee', { async: true }, async () => {
	await config();
	const db = await dataSource.initialize();

	const imToAnalystEmailMapping: Record<string, string[]> = {
		'mahendran@accel.com': ['nnandan@accel.com'],
		'prashanth@accel.com': ['vananthakrishnan@accel.com'],
		'subrata@accel.com': ['emalhotra@accel.com'],
		'anand@accel.com': ['pgoenka@accel.com'],
		'shekhar@accel.com': ['rganapathy@accel.com', 'nramesh@accel.com'],
		'prayank@accel.com': ['cjain@accel.com'],
		'barath@accel.com': ['asaxena@accel.com'],
		'abhinav@accel.com': [],
		'pagarwal@accel.com': [],
		'rparekh@accel.com': ['skhatri@accel.com'],
		'rgarg@accel.com': ['ywadhwa@accel.com']
	};

	try {
		const userRepo = db.getRepository('users');
		const reporteeRepo = db.getRepository('report_reportee');

		// Archive existing data
		await reporteeRepo.update({ deletedAt: IsNull() }, { deletedAt: new Date() });
		console.log('Archived existing data');
		console.log('New mapping process start');

		// Collect all unique emails from keys and values
		const uniqueEmails = new Set<string>();
		for (const [imEmail, analystEmails] of Object.entries(imToAnalystEmailMapping)) {
			uniqueEmails.add(imEmail);
			analystEmails.forEach((email) => uniqueEmails.add(email));
		}

		// Fetch only required users
		const users = await userRepo.find({
			where: {
				email: In([...uniqueEmails])
			},
			select: ['id', 'email']
		});

		const emailToIdMap = new Map<string, string>();
		users.forEach((user) => {
			emailToIdMap.set(user.email.toLowerCase(), user.id);
		});

		const reporteeRecords = [];
		const flattenedMappings = Object.entries(imToAnalystEmailMapping).flatMap(([imEmail, analystEmails]) =>
			analystEmails.map((analystEmail) => ({
				managerEmail: imEmail,
				reporteeEmail: analystEmail
			}))
		);

		// process all flattened pairs in a loop
		for (const { managerEmail, reporteeEmail } of flattenedMappings) {
			const managerId = emailToIdMap.get(managerEmail);
			const reporteeId = emailToIdMap.get(reporteeEmail);

			if (!managerId || !reporteeId) {
				const text = !managerId ? `Manager not found for email: ${managerEmail}` : `Reportee not found for email: ${reporteeEmail}`;
				console.warn(text);
				continue;
			}

			reporteeRecords.push({
				managerId,
				reporteeId
			});
		}

		if (!reporteeRecords.length) {
			console.log('No mappings to insert.');
		}

		await reporteeRepo.save(reporteeRecords);
		console.log('New mappings inserted');
	} catch (error) {
		console.error('Error while creating mappings:', error);
	} finally {
		await db.destroy();
	}

	complete();
});

desc('im and analyst mapping in reportee table');
task('create_im_analyst_mapping_reportee', { async: true }, async () => {
	await config();
	const db = await dataSource.initialize();

	const imToAnalystEmailMapping: Record<string, string[]> = {
		'mahendran@accel.com': ['nnandan@accel.com'],
		'prashanth@accel.com': ['vananthakrishnan@accel.com'],
		'subrata@accel.com': ['emalhotra@accel.com'],
		'anand@accel.com': ['pgoenka@accel.com'],
		'shekhar@accel.com': ['rganapathy@accel.com', 'nramesh@accel.com'],
		'prayank@accel.com': ['cjain@accel.com'],
		'barath@accel.com': ['asaxena@accel.com'],
		'abhinav@accel.com': [],
		'pagarwal@accel.com': [],
		'rparekh@accel.com': ['skhatri@accel.com'],
		'rgarg@accel.com': ['ywadhwa@accel.com']
	};

	try {
		const userRepo = db.getRepository('users');
		const reportReporteeRepo = db.getRepository('report_reportee');
		const reporteeRepo = db.getRepository('reportee');

		console.log('Archiving all current report_reportee entries...');
		await reportReporteeRepo.update({ deletedAt: IsNull() }, { deletedAt: new Date() });

		// Collect emails from mapping
		const allEmails = new Set<string>();
		for (const [manager, reportees] of Object.entries(imToAnalystEmailMapping)) {
			allEmails.add(manager);
			reportees.forEach((email) => allEmails.add(email));
		}
		console.log([...allEmails]);

		// Fetch users
		const users = await userRepo.find({
			where: {
				email: In([...allEmails])
			},
			select: ['id', 'email']
		});

		const emailToIdMap = new Map<string, string>();
		users.forEach((user) => emailToIdMap.set(user.email.toLowerCase(), user.id));

		// Build new mappings
		const reporteeMappings = [];
		const reporteeEmailPairs = new Set<string>();

		for (const [managerEmail, reporteeEmails] of Object.entries(imToAnalystEmailMapping)) {
			const managerId = emailToIdMap.get(managerEmail);
			if (!managerId) {
				console.warn(`Manager not found: ${managerEmail}`);
				continue;
			}

			for (const reporteeEmail of reporteeEmails) {
				const reporteeId = emailToIdMap.get(reporteeEmail);
				if (!reporteeId) {
					console.warn(`Reportee not found: ${reporteeEmail}`);
					continue;
				}

				reporteeMappings.push({ managerId, reporteeId });
				reporteeEmailPairs.add(`${managerId}:${reporteeId}`);
			}
		}

		// Restore previously archived mappings not in current
		console.log('Restoring old mappings not part of the new set...');
		const previouslyArchived = await reportReporteeRepo.find({
			where: {
				deletedAt: Not(IsNull())
			},
			select: ['managerId', 'reporteeId', 'deletedAt']
		});

		const toUnarchive = previouslyArchived.filter((entry) => !reporteeEmailPairs.has(`${entry.managerId}:${entry.reporteeId}`));

		if (toUnarchive.length > 0) {
			for (const record of toUnarchive) {
				await reportReporteeRepo.update({ managerId: record.managerId, reporteeId: record.reporteeId }, { deletedAt: null });
			}
			console.log(`Unarchived ${toUnarchive.length} mappings`);
		}

		// Archive all reportee table entries
		console.log('Archiving reportee table...');
		await reporteeRepo.update({ archive: false }, { archive: true });

		// Insert new reportee mappings
		const reporteeTableMappings = reporteeMappings.map(({ managerId, reporteeId }) => ({
			memberId: managerId,
			reporteeId: reporteeId
		}));

		console.log('Inserting new mappings into reportee table...');
		await reporteeRepo.save(reporteeTableMappings);

		console.log('All mapping updates completed.');
	} catch (err) {
		console.error('Error processing reportee mappings:', err);
	} finally {
		await db.destroy();
		complete();
	}
});
