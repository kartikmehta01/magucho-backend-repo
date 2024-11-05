import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1719584191121 implements MigrationInterface {
  name = 'Public1719584191121';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "training_custom_prices"
            ADD "name" character varying(50)
        `);

    await queryRunner.query(`
            UPDATE "training_custom_prices" as tcp
            SET "name" = op.name
            FROM "training_price_options" as op
            WHERE "tcp"."price_option_id" = "op"."id"`);

    await queryRunner.query(`
            ALTER TABLE "training_custom_prices"
            ADD "is_active" boolean NOT NULL DEFAULT true
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_custom_prices"
            ADD "name" character varying(50)
        `);
    await queryRunner.query(`
            UPDATE "experience_custom_prices" as tcp
            SET "name" = op.name
            FROM "experience_price_options" as op
            WHERE "tcp"."price_option_id" = "op"."id"`);
    await queryRunner.query(`
            ALTER TABLE "experience_custom_prices"
            ADD "is_active" boolean NOT NULL DEFAULT true
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "experience_custom_prices" DROP COLUMN "is_active"
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_custom_prices" DROP COLUMN "name"
        `);
    await queryRunner.query(`
            ALTER TABLE "training_custom_prices" DROP COLUMN "is_active"
        `);
    await queryRunner.query(`
            ALTER TABLE "training_custom_prices" DROP COLUMN "name"
        `);
  }
}
