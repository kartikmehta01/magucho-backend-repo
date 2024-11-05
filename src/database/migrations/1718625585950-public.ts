import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1718625585950 implements MigrationInterface {
  name = 'Public1718625585950';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "training_reviews" DROP CONSTRAINT "UQ_af36f64ba10679c43f4409284d6"
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_reviews" DROP CONSTRAINT "UQ_2d87085abef1e5c1faf4ed4e936"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "short_description" character varying(500)
        `);
    await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_e842f86a596348a4abec6d953a" ON "training_reviews" ("user_id", "booking_id", "review_type")
            WHERE "deleted_at" IS NULL
        `);
    await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_71b87b314e73cb99b2eccc2d83" ON "experience_reviews" ("user_id", "booking_id", "review_type")
            WHERE "deleted_at" IS NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "refund_requests"
            ADD "closure_date" TIMESTAMP WITH TIME ZONE
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
        ALTER TABLE "refund_requests" DROP COLUMN "closure_date"
    `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_71b87b314e73cb99b2eccc2d83"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_e842f86a596348a4abec6d953a"
        `);
    await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "short_description"
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_reviews"
            ADD CONSTRAINT "UQ_2d87085abef1e5c1faf4ed4e936" UNIQUE (
                    "user_id",
                    "experience_id",
                    "booking_id",
                    "review_type"
                )
        `);
    await queryRunner.query(`
            ALTER TABLE "training_reviews"
            ADD CONSTRAINT "UQ_af36f64ba10679c43f4409284d6" UNIQUE (
                    "user_id",
                    "training_id",
                    "booking_id",
                    "review_type"
                )
        `);
  }
}
