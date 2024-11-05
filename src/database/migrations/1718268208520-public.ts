import { MigrationInterface, QueryRunner } from "typeorm";

export class Public1718268208520 implements MigrationInterface {
    name = 'Public1718268208520'

    public async up(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "refund_remarks" character varying(250)
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "refund_remarks"
        `);

    }

}
