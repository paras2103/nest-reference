import { MigrationInterface, QueryRunner } from 'typeorm';

export class userMigration1651774274719 implements MigrationInterface {
	name = 'userMigration1651774274719';

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" text NOT NULL, "name" text NOT NULL, "linkedin_url" text NOT NULL DEFAULT '', "archive" boolean NOT NULL DEFAULT false, "affinity_api_key" text NOT NULL DEFAULT '', "googleId" text, "imageUrl" text NOT NULL DEFAULT '', "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "UQ_f382af58ab36057334fb262efd5" UNIQUE ("googleId"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`
		);
		await queryRunner.query(
			`CREATE TABLE "reportee" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "memberId" uuid NOT NULL, "reporteeId" uuid NOT NULL, "archive" boolean NOT NULL DEFAULT false, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_27463e1e577a32742e82b868f83" PRIMARY KEY ("id"))`
		);
		await queryRunner.query(
			`ALTER TABLE "reportee" ADD CONSTRAINT "FK_5431306ed50234e54449af777f7" FOREIGN KEY ("reporteeId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`ALTER TABLE "reportee" DROP CONSTRAINT "FK_5431306ed50234e54449af777f7"`);
		await queryRunner.query(`DROP TABLE "reportee"`);
		await queryRunner.query(`DROP TABLE "users"`);
	}
}
