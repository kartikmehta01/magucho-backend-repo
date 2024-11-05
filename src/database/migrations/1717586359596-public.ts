import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1717586359596 implements MigrationInterface {
  name = 'Public1717586359596';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "service_locations"
            ALTER COLUMN "lat" DROP NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "service_locations"
            ALTER COLUMN "long" DROP NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "training_locations"
            ALTER COLUMN "lat" DROP NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "training_locations"
            ALTER COLUMN "long" DROP NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_locations"
            ALTER COLUMN "lat" DROP NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_locations"
            ALTER COLUMN "long" DROP NOT NULL
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "experience_locations"
            ALTER COLUMN "long"
            SET NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_locations"
            ALTER COLUMN "lat"
            SET NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "training_locations"
            ALTER COLUMN "long"
            SET NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "training_locations"
            ALTER COLUMN "lat"
            SET NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "service_locations"
            ALTER COLUMN "long"
            SET NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "service_locations"
            ALTER COLUMN "lat"
            SET NOT NULL
        `);
  }
}
