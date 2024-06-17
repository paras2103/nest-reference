import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class UserPreferenceMapping1718088260490 implements MigrationInterface {
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.startTransaction();
		try {
			await queryRunner.createTable(
				new Table({
					name: 'users_preferences',
					columns: [
						{
							name: 'id',
							type: 'uuid',
							isPrimary: true,
							generationStrategy: 'uuid',
							default: 'uuid_generate_v4()'
						},
						{
							name: 'user_id',
							type: 'uuid',
							isNullable: false
						},
						{
							name: 'key',
							type: 'varchar',
							isNullable: false
						},
						{
							name: 'value',
							type: 'varchar',
							isNullable: false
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
					],
					foreignKeys: [
						{
							name: 'users_preferences_user_id_fkey',
							columnNames: ['user_id'],
							referencedTableName: 'users',
							referencedColumnNames: ['id']
						},
						{
							name: 'users_preferences_key_fkey',
							columnNames: ['key'],
							referencedTableName: 'preferences',
							referencedColumnNames: ['key']
						}
					],
					uniques: [{ name: 'users_preferences_user_id_key', columnNames: ['user_id', 'key'] }]
				})
			);
			await queryRunner.createIndex(
				'users_preferences',
				new TableIndex({
					name: 'idx_users_preferences_user_id',
					columnNames: ['user_id']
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
			await queryRunner.dropTable('users_preferences');

			await queryRunner.commitTransaction();
		} catch (err) {
			await queryRunner.rollbackTransaction();
			throw err;
		}
	}
}
