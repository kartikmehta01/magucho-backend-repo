import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1720249350211 implements MigrationInterface {
  name = 'Public1720249350211';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "invoice_items" DROP COLUMN "remarks"
        `);
    await queryRunner.query(`
            ALTER TABLE "invoice_items"
            ADD "remarks" character varying(250)
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "invoice_items" DROP COLUMN "remarks"
        `);
    await queryRunner.query(`
            ALTER TABLE "invoice_items"
            ADD "remarks" character varying(50)
        `);
  }
}
