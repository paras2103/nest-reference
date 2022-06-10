import { MigrationInterface, QueryRunner } from 'typeorm';

export class userRole1654599724236 implements MigrationInterface {
	name = 'userRole1654599724236';

	public async up(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(
			`CREATE TABLE "roles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "roleKey" text NOT NULL, "roleCode" integer NOT NULL, "roleTitle" text NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "archive" boolean NOT NULL DEFAULT false, CONSTRAINT "UQ_0d38a92d3e28de0b768162d6d3b" UNIQUE ("roleKey"), CONSTRAINT "UQ_6da95e99c706be73a6a4ba0c96a" UNIQUE ("roleCode"), CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY ("id"))`
		);
		await queryRunner.query(
			`CREATE TABLE "user_role_mapping" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "roleId" uuid NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "archive" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_e32fdfd41ab85b0e71775010564" PRIMARY KEY ("id"))`
		);
		await queryRunner.query(
			`ALTER TABLE "user_role_mapping" ADD CONSTRAINT "FK_25076de400dd6f229c3f3f7f5e8" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
		);
		await queryRunner.query(
			`ALTER TABLE "user_role_mapping" ADD CONSTRAINT "FK_fcd20a2b32b9ec0f80bdc409c1c" FOREIGN KEY ("roleId") REFERENCES "roles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
		);
		await queryRunner.query(
			`INSERT INTO roles (id, "roleKey", "roleCode", "roleTitle", "createdAt", "updatedAt", archive) VALUES (uuid_generate_v4(), 'GUEST', 1000,'Guest User', now(), now(), false), (uuid_generate_v4(), 'JARVIS_USER', 1001, 'Jarvis User', now(), now(), false), (uuid_generate_v4(), 'JARVIS_ADMIN' ,1002, 'Jarvis Admin', now(), now(), false);`
		);
	}

	public async down(queryRunner: QueryRunner): Promise<void> {
		await queryRunner.query(`ALTER TABLE "user_role_mapping" DROP CONSTRAINT "FK_fcd20a2b32b9ec0f80bdc409c1c"`);
		await queryRunner.query(`ALTER TABLE "user_role_mapping" DROP CONSTRAINT "FK_25076de400dd6f229c3f3f7f5e8"`);
		await queryRunner.query(`DROP TABLE "user_role_mapping"`);
		await queryRunner.query(`DROP TABLE "roles"`);
	}
}
