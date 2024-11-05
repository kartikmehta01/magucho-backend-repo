import { MigrationInterface, QueryRunner } from "typeorm";

export class Public1718352148438 implements MigrationInterface {
    name = 'Public1718352148438'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "refund_requests"
            ALTER COLUMN "status"
            SET DEFAULT 'ISSUE_RAISED'
        `);

        await queryRunner.query(`
            UPDATE "refund_requests"
            SET "status" = 'ISSUE_RAISED'
            WHERE "status" = 'REQUESTED'
        `);

        await queryRunner.query(`
            UPDATE "refund_requests"
            SET "status" = 'ISSUE_CLOSED'
            WHERE "status" = 'REJECTED'
        `);

        await queryRunner.query(`
            UPDATE "refund_requests"
            SET "status" = 'ISSUE_CLOSED_WITH_REFUND'
            WHERE "status" = 'APPROVED'
        `);

        await queryRunner.query(`
            UPDATE "refund_requests"
            SET "status" = 'DISPUTE_RAISED'
            WHERE "status" = 'DISPUTED'
        `);

        await queryRunner.query(`
            UPDATE "refund_requests"
            SET "status" = 'DISPUTE_CLOSED'
            WHERE "status" = 'CLOSED' AND "is_admin_approved" = false
        `);

        await queryRunner.query(`
            UPDATE "refund_requests"
            SET "status" = 'DISPUTE_CLOSED_WITH_REFUND'
            WHERE "status" = 'CLOSED' AND "is_admin_approved" = true
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {

    }

}
