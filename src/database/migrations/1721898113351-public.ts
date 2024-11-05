import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1721898113351 implements MigrationInterface {
  name = 'Public1721898113351';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "invoice_status" character varying(50) NOT NULL DEFAULT 'PENDING'
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "invoice_process_id" uuid
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "UQ_adb91359328c52646117e209118" UNIQUE ("invoice_process_id")
        `);

    await queryRunner.query(`
            CREATE INDEX "IDX_adb91359328c52646117e20911" ON "bookings" ("invoice_process_id")
        `);

    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_adb91359328c52646117e209118" FOREIGN KEY ("invoice_process_id") REFERENCES "schedular_process"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
        UPDATE "bookings" SET "invoice_status" = 'GENERATED' WHERE "invoice_id" IS NOT NULL
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_adb91359328c52646117e209118"
        `);

    await queryRunner.query(`
            DROP INDEX "public"."IDX_adb91359328c52646117e20911"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "UQ_adb91359328c52646117e209118"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "invoice_process_id"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "invoice_status"
        `);
  }
}
