import { MigrationInterface, QueryRunner } from "typeorm";

export class Public1715251693460 implements MigrationInterface {
    name = 'Public1715251693460'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "training_status_history" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "created_by_id" uuid NOT NULL,
                "status" character varying(50) NOT NULL,
                "remarks" character varying(250),
                "training_id" uuid NOT NULL,
                CONSTRAINT "PK_bfd3348f26ef161a45e1e2d80bb" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_status_history" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "created_by_id" uuid NOT NULL,
                "status" character varying(50) NOT NULL,
                "remarks" character varying(250),
                "experience_id" uuid NOT NULL,
                CONSTRAINT "PK_fdd758b451297a4581f35831a66" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            ALTER TABLE "users"
            ADD "trust_circles_completed" smallint NOT NULL DEFAULT '0'
        `);
        await queryRunner.query(`
            ALTER TABLE "training_status_history"
            ADD CONSTRAINT "FK_995c0cd4212919e817fffcdf0c1" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_status_history"
            ADD CONSTRAINT "FK_15d8bd82c0632a5321c5e6d2b12" FOREIGN KEY ("training_id") REFERENCES "trainings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_status_history"
            ADD CONSTRAINT "FK_d4829c0a136a5c251fc9c605d08" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_status_history"
            ADD CONSTRAINT "FK_df32a7223345502735f29a82c40" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "experience_status_history" DROP CONSTRAINT "FK_df32a7223345502735f29a82c40"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_status_history" DROP CONSTRAINT "FK_d4829c0a136a5c251fc9c605d08"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_status_history" DROP CONSTRAINT "FK_15d8bd82c0632a5321c5e6d2b12"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_status_history" DROP CONSTRAINT "FK_995c0cd4212919e817fffcdf0c1"
        `);
        await queryRunner.query(`
            ALTER TABLE "users" DROP COLUMN "trust_circles_completed"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_status_history"
        `);
        await queryRunner.query(`
            DROP TABLE "training_status_history"
        `);
    }

}
