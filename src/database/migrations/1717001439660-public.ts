import { MigrationInterface, QueryRunner } from "typeorm";

export class Public1717001439660 implements MigrationInterface {
    name = 'Public1717001439660'

    public async up(queryRunner: QueryRunner): Promise<void> {

        // create copy columns
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ADD "start_time_copy" TIME WITH TIME ZONE
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ADD "end_time_copy" TIME WITH TIME ZONE
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ADD "start_time_copy" TIME WITH TIME ZONE
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ADD "end_time_copy" TIME WITH TIME ZONE
        `);

        await queryRunner.query(`UPDATE "training_custom_slots" SET "start_time_copy" = "start_time"`);
        await queryRunner.query(`UPDATE "training_custom_slots" SET "end_time_copy" = "end_time"`);
        await queryRunner.query(`UPDATE "experience_custom_slots" SET "start_time_copy" = "start_time"`);
        await queryRunner.query(`UPDATE "experience_custom_slots" SET "end_time_copy" = "end_time"`);

        // drop start time
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots" DROP COLUMN "start_time"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots" DROP COLUMN "start_time"
        `);


        // add start time with time zone
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ADD "start_time" TIME WITH TIME ZONE
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ADD "start_time" TIME WITH TIME ZONE
        `);

        // copy data back
        await queryRunner.query(`UPDATE "training_custom_slots" SET "start_time" = "start_time_copy"`);
        await queryRunner.query(`UPDATE "experience_custom_slots" SET "start_time" = "start_time_copy"`);

        // set start time as not null
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ALTER COLUMN "start_time"
            SET NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ALTER COLUMN "start_time"
            SET NOT NULL
        `);

        // drop end time
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots" DROP COLUMN "end_time"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots" DROP COLUMN "end_time"
        `);

        // add end time with time zone
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ADD "end_time" TIME WITH TIME ZONE
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ADD "end_time" TIME WITH TIME ZONE
        `);

        // copy data back
        await queryRunner.query(`UPDATE "training_custom_slots" SET "end_time" = "end_time_copy"`);
        await queryRunner.query(`UPDATE "experience_custom_slots" SET "end_time" = "end_time_copy"`);

        // drop copy columns
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots" DROP COLUMN "end_time_copy"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots" DROP COLUMN "start_time_copy"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots" DROP COLUMN "end_time_copy"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots" DROP COLUMN "start_time_copy"
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        // create copy columns
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ADD "start_time_copy" TIME WITH TIME ZONE
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ADD "end_time_copy" TIME WITH TIME ZONE
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ADD "start_time_copy" TIME WITH TIME ZONE
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ADD "end_time_copy" TIME WITH TIME ZONE
        `);

        await queryRunner.query(`UPDATE "training_custom_slots" SET "start_time_copy" = "start_time"`);
        await queryRunner.query(`UPDATE "training_custom_slots" SET "end_time_copy" = "end_time"`);
        await queryRunner.query(`UPDATE "experience_custom_slots" SET "start_time_copy" = "start_time"`);
        await queryRunner.query(`UPDATE "experience_custom_slots" SET "end_time_copy" = "end_time"`);


        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots" DROP COLUMN "end_time"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ADD "end_time" TIME
        `);
        await queryRunner.query(`UPDATE "experience_custom_slots" SET "end_time" = "end_time_copy"`);



        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots" DROP COLUMN "start_time"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ADD "start_time" TIME
        `);
        await queryRunner.query(`UPDATE "experience_custom_slots" SET "start_time" = "start_time_copy"`);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ALTER COLUMN "start_time"
            SET NOT NULL
        `);


        await queryRunner.query(`
            ALTER TABLE "training_custom_slots" DROP COLUMN "end_time"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ADD "end_time" TIME
        `);
        await queryRunner.query(`UPDATE "training_custom_slots" SET "end_time" = "end_time_copy"`);



        await queryRunner.query(`
            ALTER TABLE "training_custom_slots" DROP COLUMN "start_time"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ADD "start_time" TIME
        `);
        await queryRunner.query(`UPDATE "training_custom_slots" SET "start_time" = "start_time_copy"`);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ALTER COLUMN "start_time"
            SET NOT NULL
        `);

        // drop copy columns
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots" DROP COLUMN "end_time_copy"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots" DROP COLUMN "start_time_copy"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots" DROP COLUMN "end_time_copy"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots" DROP COLUMN "start_time_copy"
        `);
    }

}
