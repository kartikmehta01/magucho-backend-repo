import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1719680996172 implements MigrationInterface {
  name = 'Public1719680996172';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "invoices"
            ADD "mail_status" character varying(50) NOT NULL DEFAULT 'PENDING'
        `);
    await queryRunner.query(`
          ALTER TABLE "invoices"
          ADD "mail_error" character varying
      `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "invoices" DROP COLUMN "mail_status"
        `);
    await queryRunner.query(`
          ALTER TABLE "invoices" DROP COLUMN "mail_status"
      `);
  }
}
