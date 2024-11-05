import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1719399029765 implements MigrationInterface {
  name = 'Public1719399029765';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "booking_history"
            ADD "remarks_copy" character varying(250)
        `);
    await queryRunner.query(`
            UPDATE "booking_history"
            SET "remarks_copy" = "remarks"
        `);
    await queryRunner.query(`
            ALTER TABLE "booking_history" DROP COLUMN "remarks"
        `);
    await queryRunner.query(`
            ALTER TABLE "booking_history"
            ADD "remarks" character varying(250)
        `);
    await queryRunner.query(`
            UPDATE "booking_history"
            SET "remarks" = "remarks_copy"
        `);
    await queryRunner.query(`
            ALTER TABLE "booking_history" DROP COLUMN "remarks_copy"
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "booking_history" DROP COLUMN "remarks"
        `);
    await queryRunner.query(`
            ALTER TABLE "booking_history"
            ADD "remarks" character varying(50)
        `);
  }
}
