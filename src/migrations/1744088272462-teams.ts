import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class Teams1744088272462 implements MigrationInterface {
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.startTransaction();

		try {
			await queryRunner.createTable(
				new Table({
					name: 'teams',
					columns: [
						{
							name: 'id',
							type: 'uuid',
							isPrimary: true,
							generationStrategy: 'uuid',
							default: 'uuid_generate_v4()'
						},
						{
							name: 'name',
							type: 'varchar',
							isNullable: false
						},
						{
							name: 'code',
							type: 'varchar',
							isNullable: false
						}
					]
				}),
				true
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
			await queryRunner.dropTable('teams');
			await queryRunner.commitTransaction();
		} catch (err) {
			await queryRunner.rollbackTransaction();
			throw err;
		}
	}
}
