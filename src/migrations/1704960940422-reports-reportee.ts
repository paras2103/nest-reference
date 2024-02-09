import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class ReportReportee1704960940422 implements MigrationInterface {
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.startTransaction();

		try {
			await queryRunner.createTable(
				new Table({
					name: 'report_reportee',
					columns: [
						{
							name: 'id',
							type: 'uuid',
							isPrimary: true,
							isGenerated: true,
							generationStrategy: 'uuid',
							default: 'uuid_generate_v4()'
						},
						{
							name: 'manager_id',
							type: 'uuid',
							isNullable: false
						},
						{
							name: 'reportee_id',
							type: 'uuid',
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
							name: 'fk_report-reportee_manager_id',
							columnNames: ['manager_id'],
							referencedTableName: 'users',
							referencedColumnNames: ['id'],
							onDelete: 'CASCADE'
						},
						{
							name: 'fk_report-reportee_reportee_id',
							columnNames: ['reportee_id'],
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
			await queryRunner.dropTable('report_reportee');

			await queryRunner.commitTransaction();
		} catch (err) {
			await queryRunner.rollbackTransaction();
			throw err;
		}
	}
}
