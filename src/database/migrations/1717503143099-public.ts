import { MigrationInterface, QueryRunner } from "typeorm";

export class Public1717503143099 implements MigrationInterface {
    name = 'Public1717503143099'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "products"
            ALTER COLUMN "is_refundable" DROP NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "products"
            ALTER COLUMN "is_refundable" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "trainings"
            ALTER COLUMN "is_refundable" DROP NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "trainings"
            ALTER COLUMN "is_refundable" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "experiences"
            ALTER COLUMN "is_refundable" DROP NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "experiences"
            ALTER COLUMN "is_refundable" DROP DEFAULT
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "experiences"
            ALTER COLUMN "is_refundable"
            SET DEFAULT false
        `);
        await queryRunner.query(`
            ALTER TABLE "experiences"
            ALTER COLUMN "is_refundable"
            SET NOT NULL
        `);

        await queryRunner.query(`
            ALTER TABLE "trainings"
            ALTER COLUMN "is_refundable"
            SET DEFAULT false
        `);
        await queryRunner.query(`
            ALTER TABLE "trainings"
            ALTER COLUMN "is_refundable"
            SET NOT NULL
        `);

        await queryRunner.query(`
            ALTER TABLE "products"
            ALTER COLUMN "is_refundable"
            SET DEFAULT false
        `);
        await queryRunner.query(`
            ALTER TABLE "products"
            ALTER COLUMN "is_refundable"
            SET NOT NULL
        `);
    }

}
