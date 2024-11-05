import { MigrationInterface, QueryRunner } from "typeorm";

export class Public1715012780418 implements MigrationInterface {
    name = 'Public1715012780418'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "trainings"
            ALTER COLUMN "commission" DROP DEFAULT
        `);
        await queryRunner.query(`
            ALTER TABLE "experiences"
            ALTER COLUMN "commission" DROP DEFAULT
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "experiences"
            ALTER COLUMN "commission"
            SET DEFAULT '10'
        `);
        await queryRunner.query(`
            ALTER TABLE "trainings"
            ALTER COLUMN "commission"
            SET DEFAULT '10'
        `);
    }

}
