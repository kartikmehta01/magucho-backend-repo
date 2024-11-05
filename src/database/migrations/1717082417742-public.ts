import { MigrationInterface, QueryRunner } from "typeorm";

export class Public1717082417742 implements MigrationInterface {
    name = 'Public1717082417742'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_9e7dbf46550a01424361b2ddc6" ON "training_slot_options" ("training_id", "start_time")
            WHERE "end_time" IS NULL AND "deleted_at" IS NULL
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_297fc61205fb532cbd25c817ab" ON "training_slot_options" ("start_time", "end_time", "training_id")
            WHERE "deleted_at" IS NULL
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_be3cde37dd31c5f0adedb03c3e" ON "training_custom_slots" ("schedule_id", "start_time")
            WHERE "end_time" IS NULL AND "deleted_at" IS NULL
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_d354690624c2cfa02dc68936e5" ON "training_custom_slots" ("start_time", "end_time", "schedule_id")
            WHERE "deleted_at" IS NULL
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_b3c8c6b8a2c632dc443c8dd3f4" ON "experience_slot_options" ("experience_id", "start_time")
            WHERE "end_time" IS NULL AND "deleted_at" IS NULL
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_b20c40e2728958969cfc47cae9" ON "experience_slot_options" ("start_time", "end_time", "experience_id")
            WHERE "deleted_at" IS NULL
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_fd7cf80fb2d593dc0d7ebd044a" ON "experience_custom_slots" ("schedule_id", "start_time")
            WHERE "end_time" IS NULL AND "deleted_at" IS NULL
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_9dadc447d1b718247f427b9874" ON "experience_custom_slots" ("start_time", "end_time", "schedule_id")
            WHERE "deleted_at" IS NULL
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
            DROP INDEX "public"."IDX_9dadc447d1b718247f427b9874"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_fd7cf80fb2d593dc0d7ebd044a"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_b20c40e2728958969cfc47cae9"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_b3c8c6b8a2c632dc443c8dd3f4"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_d354690624c2cfa02dc68936e5"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_be3cde37dd31c5f0adedb03c3e"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_297fc61205fb532cbd25c817ab"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_9e7dbf46550a01424361b2ddc6"
        `);

    }

}
