import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class Role1704957991157 implements MigrationInterface {
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.startTransaction();

		try {
			await queryRunner.createTable(
				new Table({
					name: 'roles',
					columns: [
						{
							name: 'id',
							type: 'uuid',
							isPrimary: true,
							generationStrategy: 'uuid',
							default: 'uuid_generate_v4()'
						},
						{
							name: 'role_key',
							type: 'varchar',
							isUnique: true,
							isNullable: false
						},
						{
							name: 'role_code',
							type: 'int',
							isUnique: true,
							isNullable: false
						},
						{
							name: 'role_title',
							type: 'varchar',
							isNullable: false
						},
						{
							name: 'archive',
							type: 'boolean',
							isNullable: false,
							default: false
						},
						{
							name: 'created_at',
							type: 'timestamp',
							default: 'now()'
						},
						{
							name: 'updated_at',
							type: 'timestamp',
							default: 'now()'
						},
						{
							name: 'deleted_at',
							type: 'timestamp with time zone',
							isNullable: true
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
			await queryRunner.dropTable('roles');

			await queryRunner.commitTransaction();
		} catch (err) {
			await queryRunner.rollbackTransaction();
			throw err;
		}
	}
}
