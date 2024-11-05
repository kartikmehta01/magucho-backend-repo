import { MigrationInterface, QueryRunner } from "typeorm";

export class Public1717574906174 implements MigrationInterface {
    name = 'Public1717574906174'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "training_slot_options"
            ADD "is_all_day" boolean NOT NULL DEFAULT false
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ADD "is_all_day" boolean NOT NULL DEFAULT false
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_slot_options"
            ADD "is_all_day" boolean NOT NULL DEFAULT false
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ADD "is_all_day" boolean NOT NULL DEFAULT false
        `);
        await queryRunner.query(`UPDATE "training_slot_options" SET "is_all_day" = true WHERE 
            name in ('whole day','Any Time') and start_time = '00:00:00'`);

        await queryRunner.query(`with adso as (select "id" from training_slot_options where is_all_day = true) 
            update training_custom_slots set is_all_day =true where slot_option_id in (select * from adso)`);

        await queryRunner.query(`UPDATE "experience_slot_options" SET "is_all_day" = true WHERE
            name in ('whole day','Any Time') and start_time = '00:00:00'`);

        await queryRunner.query(`with adso as (select "id" from experience_slot_options where is_all_day = true) 
            update experience_custom_slots set is_all_day =true where slot_option_id in (select * from adso)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots" DROP COLUMN "is_all_day"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_slot_options" DROP COLUMN "is_all_day"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots" DROP COLUMN "is_all_day"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_slot_options" DROP COLUMN "is_all_day"
        `);
    }

}
