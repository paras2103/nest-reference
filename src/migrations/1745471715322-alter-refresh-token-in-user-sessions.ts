import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterRefreshTokenInUserSessions1745471715322 implements MigrationInterface {
	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
          ALTER TABLE "user_salesforce_token"
          ALTER COLUMN "refresh_token" DROP NOT NULL
        `);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`
          ALTER TABLE "user_salesforce_token"
          ALTER COLUMN "refresh_token" SET NOT NULL
        `);
	}
}
