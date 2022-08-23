import {MigrationInterface, QueryRunner} from "typeorm";

export class UserAuth1661263455781 implements MigrationInterface {
    name = 'UserAuth1661263455781'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "roles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "role_key" text NOT NULL, "role_code" integer NOT NULL, "role_title" text NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "archive" boolean NOT NULL DEFAULT false, CONSTRAINT "UQ_debea95a0b2fc0c1ef71690fd60" UNIQUE ("role_key"), CONSTRAINT "UQ_3feee96f9a604421f24496988db" UNIQUE ("role_code"), CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "user_role_mapping" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "role_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "archive" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_e32fdfd41ab85b0e71775010564" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."users_source_enum" AS ENUM('web', 'google')`);
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" text NOT NULL, "email" text NOT NULL, "organization" text NOT NULL DEFAULT '', "linkedin_url" text NOT NULL DEFAULT '', "archive" boolean NOT NULL DEFAULT false, "affinity_api_key" text NOT NULL DEFAULT '', "source" "public"."users_source_enum" NOT NULL DEFAULT 'web', "google_id" text, "image_url" text NOT NULL DEFAULT '', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "UQ_0bd5012aeb82628e07f6a1be53b" UNIQUE ("google_id"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "reportee" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "member_id" uuid NOT NULL, "reportee_id" uuid NOT NULL, "archive" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_27463e1e577a32742e82b868f83" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "user_role_mapping" ADD CONSTRAINT "FK_602e47e915d8f2cb7515e51e64d" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_role_mapping" ADD CONSTRAINT "FK_35ce72cdd0a4060d0e53629ea3f" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "reportee" ADD CONSTRAINT "FK_c0383d93a637d963941933edbfd" FOREIGN KEY ("reportee_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "reportee" DROP CONSTRAINT "FK_c0383d93a637d963941933edbfd"`);
        await queryRunner.query(`ALTER TABLE "user_role_mapping" DROP CONSTRAINT "FK_35ce72cdd0a4060d0e53629ea3f"`);
        await queryRunner.query(`ALTER TABLE "user_role_mapping" DROP CONSTRAINT "FK_602e47e915d8f2cb7515e51e64d"`);
        await queryRunner.query(`DROP TABLE "reportee"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TYPE "public"."users_source_enum"`);
        await queryRunner.query(`DROP TABLE "user_role_mapping"`);
        await queryRunner.query(`DROP TABLE "roles"`);
    }

}
