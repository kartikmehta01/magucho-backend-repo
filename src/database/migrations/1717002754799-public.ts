import { MigrationInterface, QueryRunner } from "typeorm";

export class Public1717002754799 implements MigrationInterface {
    name = 'Public1717002754799'

    public async up(queryRunner: QueryRunner): Promise<void> {

        // create copy columns
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule"
            ADD "start_time_copy" TIME WITH TIME ZONE
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule"
            ADD "end_time_copy" TIME WITH TIME ZONE
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule"
            ADD "start_time_copy" TIME WITH TIME ZONE
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule"
            ADD "end_time_copy" TIME WITH TIME ZONE
        `);

        await queryRunner.query(`UPDATE "booking_training_schedule" SET "start_time_copy" = "start_time"`);
        await queryRunner.query(`UPDATE "booking_training_schedule" SET "end_time_copy" = "end_time"`);
        await queryRunner.query(`UPDATE "booking_experience_schedule" SET "start_time_copy" = "start_time"`);
        await queryRunner.query(`UPDATE "booking_experience_schedule" SET "end_time_copy" = "end_time"`);

        // drop start time
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule" DROP COLUMN "start_time"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule" DROP COLUMN "start_time"
        `);


        // add start time with time zone
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule"
            ADD "start_time" TIME WITH TIME ZONE
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule"
            ADD "start_time" TIME WITH TIME ZONE
        `);

        // copy data back
        await queryRunner.query(`UPDATE "booking_training_schedule" SET "start_time" = "start_time_copy"`);
        await queryRunner.query(`UPDATE "booking_experience_schedule" SET "start_time" = "start_time_copy"`);

        // set start time as not null
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule"
            ALTER COLUMN "start_time"
            SET NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule"
            ALTER COLUMN "start_time"
            SET NOT NULL
        `);

        // drop end time
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule" DROP COLUMN "end_time"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule" DROP COLUMN "end_time"
        `);

        // add end time with time zone
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule"
            ADD "end_time" TIME WITH TIME ZONE
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule"
            ADD "end_time" TIME WITH TIME ZONE
        `);

        // copy data back
        await queryRunner.query(`UPDATE "booking_training_schedule" SET "end_time" = "end_time_copy"`);
        await queryRunner.query(`UPDATE "booking_experience_schedule" SET "end_time" = "end_time_copy"`);

        // drop copy columns
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule" DROP COLUMN "end_time_copy"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule" DROP COLUMN "start_time_copy"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule" DROP COLUMN "end_time_copy"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule" DROP COLUMN "start_time_copy"
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        // create copy columns
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule"
            ADD "start_time_copy" TIME WITH TIME ZONE
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule"
            ADD "end_time_copy" TIME WITH TIME ZONE
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule"
            ADD "start_time_copy" TIME WITH TIME ZONE
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule"
            ADD "end_time_copy" TIME WITH TIME ZONE
        `);

        await queryRunner.query(`UPDATE "booking_training_schedule" SET "start_time_copy" = "start_time"`);
        await queryRunner.query(`UPDATE "booking_training_schedule" SET "end_time_copy" = "end_time"`);
        await queryRunner.query(`UPDATE "booking_experience_schedule" SET "start_time_copy" = "start_time"`);
        await queryRunner.query(`UPDATE "booking_experience_schedule" SET "end_time_copy" = "end_time"`);


        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule" DROP COLUMN "end_time"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule"
            ADD "end_time" TIME
        `);
        await queryRunner.query(`UPDATE "booking_experience_schedule" SET "end_time" = "end_time_copy"`);



        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule" DROP COLUMN "start_time"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule"
            ADD "start_time" TIME
        `);
        await queryRunner.query(`UPDATE "booking_experience_schedule" SET "start_time" = "start_time_copy"`);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule"
            ALTER COLUMN "start_time"
            SET NOT NULL
        `);


        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule" DROP COLUMN "end_time"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule"
            ADD "end_time" TIME
        `);
        await queryRunner.query(`UPDATE "booking_training_schedule" SET "end_time" = "end_time_copy"`);



        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule" DROP COLUMN "start_time"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule"
            ADD "start_time" TIME
        `);
        await queryRunner.query(`UPDATE "booking_training_schedule" SET "start_time" = "start_time_copy"`);
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule"
            ALTER COLUMN "start_time"
            SET NOT NULL
        `);

        // drop copy columns
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule" DROP COLUMN "end_time_copy"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule" DROP COLUMN "start_time_copy"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule" DROP COLUMN "end_time_copy"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule" DROP COLUMN "start_time_copy"
        `);
    }

}
