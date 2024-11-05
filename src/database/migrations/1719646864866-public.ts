import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1719646864866 implements MigrationInterface {
  name = 'Public1719646864866';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "training_custom_prices"
            ADD "description" character varying(50)
        `);
    await queryRunner.query(`
            UPDATE "training_custom_prices" as tcp
            SET "description" = op.description
            FROM "training_price_options" as op
            WHERE "tcp"."price_option_id" = "op"."id"`);
    await queryRunner.query(`
            ALTER TABLE "experience_custom_prices"
            ADD "description" character varying(50)
        `);
    await queryRunner.query(`
            UPDATE "experience_custom_prices" as tcp
            SET "description" = op.description
            FROM "experience_price_options" as op
            WHERE "tcp"."price_option_id" = "op"."id"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "experience_custom_prices" DROP COLUMN "description"
        `);
    await queryRunner.query(`
            ALTER TABLE "training_custom_prices" DROP COLUMN "description"
        `);
  }
}
