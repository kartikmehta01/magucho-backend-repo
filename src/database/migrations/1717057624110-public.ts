import { MigrationInterface, QueryRunner } from "typeorm";

export class Public1717057624110 implements MigrationInterface {
    name = 'Public1717057624110'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`UPDATE "experience_custom_slots" SET "booked_quantity" = 0 WHERE "booked_quantity" < 0`);
        await queryRunner.query(`UPDATE "training_custom_slots" SET "booked_quantity" = 0 WHERE "booked_quantity" < 0`);

        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ADD CONSTRAINT "CHK_e41d7128018fd7093ddfb31b32" CHECK ("booked_quantity" >= 0)
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ADD CONSTRAINT "CHK_79a768c2bfd8a847095e2392a5" CHECK ("booked_quantity" >= 0)
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots" DROP CONSTRAINT "CHK_79a768c2bfd8a847095e2392a5"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots" DROP CONSTRAINT "CHK_e41d7128018fd7093ddfb31b32"
        `);
    }
}
