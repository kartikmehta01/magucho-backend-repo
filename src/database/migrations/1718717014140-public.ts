import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1718717014140 implements MigrationInterface {
  name = 'Public1718717014140';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "trainings"
            ADD "listing_date" TIMESTAMP WITH TIME ZONE
        `);
    await queryRunner.query(`
            ALTER TABLE "experiences"
            ADD "listing_date" TIMESTAMP WITH TIME ZONE
        `);
    await queryRunner.query(`
            ALTER TABLE "refunds"
            ADD "refund_number" character varying
        `);
    await queryRunner.query(`
            ALTER TABLE "refunds"
            ADD CONSTRAINT "UQ_fc141a23aa0c9ec7671d4b7ac15" UNIQUE ("refund_number")
        `);

    await queryRunner.query(`
            UPDATE trainings SET listing_date = created_at where listing_date is null AND status = 'PUBLISHED'
        `);
    await queryRunner.query(`
            UPDATE experiences SET listing_date = created_at where listing_date is null AND status = 'PUBLISHED'
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
        ALTER TABLE "refunds" DROP CONSTRAINT "UQ_fc141a23aa0c9ec7671d4b7ac15"
    `);
    await queryRunner.query(`
            ALTER TABLE "refunds" DROP COLUMN "refund_number"
        `);
    await queryRunner.query(`
            ALTER TABLE "experiences" DROP COLUMN "listing_date"
        `);
    await queryRunner.query(`
            ALTER TABLE "trainings" DROP COLUMN "listing_date"
        `);
  }
}
