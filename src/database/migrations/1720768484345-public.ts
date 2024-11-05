import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1720768484345 implements MigrationInterface {
  name = 'Public1720768484345';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "payouts" DROP CONSTRAINT "UQ_131e1a40a1aba8e742596d8e97a"
        `);
    await queryRunner.query(`
            ALTER TABLE "payouts" DROP COLUMN "payment_reference_number"
        `);
    await queryRunner.query(`
            ALTER TABLE "payouts"
            ADD "payment_remarks" character varying(250)
        `);

    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "source" character varying(100)
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "payouts" DROP COLUMN "payment_remarks"
        `);
    await queryRunner.query(`
            ALTER TABLE "payouts"
            ADD "payment_reference_number" character varying(50)
        `);
    await queryRunner.query(`
            ALTER TABLE "payouts"
            ADD CONSTRAINT "UQ_131e1a40a1aba8e742596d8e97a" UNIQUE ("payment_reference_number")
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "source"
        `);
  }
}
