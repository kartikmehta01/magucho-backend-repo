import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1718874087317 implements MigrationInterface {
  name = 'Public1718874087317';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "booking_training_schedule"
            ALTER COLUMN "start_time" DROP NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule"
            ALTER COLUMN "start_time" DROP NOT NULL
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule"
            ALTER COLUMN "start_time"
            SET NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "booking_training_schedule"
            ALTER COLUMN "start_time"
            SET NOT NULL
        `);
  }
}
