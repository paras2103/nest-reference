import {MigrationInterface, QueryRunner} from "typeorm";

export class userSchemaUpdateMigration1652183175464 implements MigrationInterface {
    name = 'userSchemaUpdateMigration1652183175464'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "organization" text NOT NULL DEFAULT ''`);
        await queryRunner.query(`CREATE TYPE "public"."users_source_enum" AS ENUM('web', 'google')`);
        await queryRunner.query(`ALTER TABLE "users" ADD "source" "public"."users_source_enum" NOT NULL DEFAULT 'web'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "source"`);
        await queryRunner.query(`DROP TYPE "public"."users_source_enum"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "organization"`);
    }

}
