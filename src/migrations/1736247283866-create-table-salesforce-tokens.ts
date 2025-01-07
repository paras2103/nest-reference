import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class UserSalesforceToken1736247283866 implements MigrationInterface {
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.startTransaction();

		try {
			await queryRunner.createTable(
				new Table({
					name: 'user_salesforce_token',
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
							name: 'access_token',
							type: 'text',
							isNullable: false
						},
						{
							name: 'refresh_token',
							type: 'text',
							isNullable: false
						},
						{
							name: 'created_at',
							type: 'timestamp with time zone',
							isNullable: false,
							default: 'CURRENT_TIMESTAMP'
						},
						{
							name: 'updated_at',
							type: 'timestamp with time zone',
							isNullable: false,
							default: 'CURRENT_TIMESTAMP'
						},
						{
							name: 'deleted_at',
							type: 'timestamp with time zone',
							isNullable: true
						}
					],
					foreignKeys: [
						{
							name: 'user_salesforce_token_user_id_fk',
							columnNames: ['user_id'],
							referencedTableName: 'users',
							referencedColumnNames: ['id'],
							onDelete: 'CASCADE'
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
			await queryRunner.dropTable('user_salesforce_token');

			await queryRunner.commitTransaction();
		} catch (err) {
			await queryRunner.rollbackTransaction();
			throw err;
		}
	}
}
