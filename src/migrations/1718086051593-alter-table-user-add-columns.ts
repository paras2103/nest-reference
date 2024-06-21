import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class Columns1718086051593 implements MigrationInterface {
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.startTransaction();

		try {
			await queryRunner.addColumn(
				'users',
				new TableColumn({
					name: 'designation',
					type: 'varchar',
					isNullable: true
				})
			);

			await queryRunner.addColumn(
				'users',
				new TableColumn({
					name: 'has_calendar_access',
					type: 'boolean',
					isNullable: false,
					default: false
				})
			);

			await queryRunner.addColumn(
				'users',
				new TableColumn({
					name: 'country_code',
					type: 'char',
					length: '3',
					isNullable: true
				})
			);

			await queryRunner.addColumn(
				'users',
				new TableColumn({
					name: 'mobile',
					type: 'varchar',
					length: '15',
					isNullable: true
				})
			);

			await queryRunner.commitTransaction();
		} catch (err) {
			await queryRunner.rollbackTransaction();
			throw err;
		}
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.startTransaction();
		try {
			await queryRunner.dropColumn('users', 'designation');
			await queryRunner.dropColumn('users', 'mobile');
			await queryRunner.dropColumn('users', 'has_calendar_access');
			await queryRunner.dropColumn('users', 'country_code');
			await queryRunner.commitTransaction();
		} catch (err) {
			await queryRunner.rollbackTransaction();
			throw err;
		}
	}
}
