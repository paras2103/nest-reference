import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class Users1704956115511 implements MigrationInterface {
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.startTransaction();

		try {
			await queryRunner.createTable(
				new Table({
					name: 'users',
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
							name: 'email',
							type: 'varchar',
							isUnique: true,
							isNullable: false
						},
						{
							name: 'organization',
							type: 'varchar',
							isNullable: false,
							default: "''"
						},
						{
							name: 'linkedin_url',
							type: 'text',
							isNullable: false,
							default: "''"
						},
						{
							name: 'archive',
							type: 'boolean',
							isNullable: false,
							default: false
						},
						{
							name: 'affinity_api_key',
							type: 'varchar',
							isNullable: false,
							default: "''"
						},
						{
							name: 'source',
							type: 'enum',
							enum: ['web', 'google'],
							default: "'web'"
						},
						{
							name: 'google_id',
							type: 'varchar',
							isUnique: true,
							isNullable: true
						},
						{
							name: 'image_url',
							type: 'text',
							isNullable: false,
							default: "''"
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
				}),
				true
			);

			await queryRunner.commitTransaction();
		} catch (err) {
			await queryRunner.rollbackTransaction();
			console.log(err);
			throw err;
		}
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.startTransaction();
		try {
			await queryRunner.dropTable('users');

			await queryRunner.commitTransaction();
		} catch (err) {
			await queryRunner.rollbackTransaction();
			throw err;
		}
	}
}
