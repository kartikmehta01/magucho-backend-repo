import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1721983181536 implements MigrationInterface {
  name = 'Public1721983181536';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "company_bank_accounts" DROP CONSTRAINT "UQ_51bed4efc8fb07f363cd706d2e2"
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "company_bank_accounts"
            ADD CONSTRAINT "UQ_51bed4efc8fb07f363cd706d2e2" UNIQUE ("account_number")
        `);
  }
}
