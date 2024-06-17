import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class Preference1718088221236 implements MigrationInterface {
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.startTransaction();
		try {
			await queryRunner.createTable(
				new Table({
					name: 'preferences',
					columns: [
						{
							name: 'id',
							type: 'uuid',
							isPrimary: true,
							generationStrategy: 'uuid',
							default: 'uuid_generate_v4()'
						},
						{
							name: 'key',
							type: 'varchar',
							isUnique: true,
							isNullable: false
						},
						{
							name: 'name',
							type: 'varchar',
							isUnique: true,
							isNullable: false
						},
						{
							name: 'description',
							type: 'varchar',
							isNullable: false
						},
						{
							name: 'data_type',
							type: 'enum',
							enum: ['boolean', 'text', 'enum'],
							default: "'text'",
							isNullable: false
						},
						{
							name: 'allowed_values',
							type: 'varchar []',
							isNullable: true
						},
						{
							name: 'default_value',
							type: 'varchar',
							isNullable: true
						},
						{
							name: 'created_at',
							type: 'timestamp with time zone',
							default: 'CURRENT_TIMESTAMP',
							isNullable: false
						},
						{
							name: 'updated_at',
							type: 'timestamp with time zone',
							default: 'CURRENT_TIMESTAMP',
							isNullable: false
						},
						{
							name: 'deleted_at',
							type: 'timestamp with time zone',
							isNullable: true
						}
					]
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
			await queryRunner.dropTable('preferences');

			await queryRunner.commitTransaction();
		} catch (err) {
			await queryRunner.rollbackTransaction();
			throw err;
		}
	}
}
