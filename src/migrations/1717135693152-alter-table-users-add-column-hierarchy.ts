import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class Hierarchy1704956115512 implements MigrationInterface {
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.startTransaction();

		try {
			await queryRunner.addColumn(
				'users',
				new TableColumn({
					name: 'hierarchy',
					type: 'int',
					isNullable: false,
					default: 0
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
			await queryRunner.dropColumn('users', 'hierarchy');
			await queryRunner.commitTransaction();
		} catch (err) {
			await queryRunner.rollbackTransaction();
			throw err;
		}
	}
}
