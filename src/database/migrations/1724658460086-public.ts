import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1724658460086 implements MigrationInterface {
  name = 'Public1724658460086';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "vendor_requests" DROP CONSTRAINT "UQ_c514d9352399506972fe7b86f76"
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "vendor_requests"
            ADD CONSTRAINT "UQ_c514d9352399506972fe7b86f76" UNIQUE ("email")
        `);
  }
}
