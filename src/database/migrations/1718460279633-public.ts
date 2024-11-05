import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1718460279633 implements MigrationInterface {
  name = 'Public1718460279633';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "support_requests" DROP CONSTRAINT "UQ_35524d1b894b8a20686d74c6db7"
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {}
}
