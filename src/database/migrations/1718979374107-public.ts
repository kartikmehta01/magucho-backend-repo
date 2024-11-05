import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1718979374107 implements MigrationInterface {
  name = 'Public1718979374107';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "product_rating_stats"
            ADD "deleted_at" TIMESTAMP WITH TIME ZONE
        `);
    await queryRunner.query(`
            ALTER TABLE "training_rating_stats"
            ADD "deleted_at" TIMESTAMP WITH TIME ZONE
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_rating_stats"
            ADD "deleted_at" TIMESTAMP WITH TIME ZONE
        `);
    await queryRunner.query(`
            ALTER TABLE "user_rating_stats"
            ADD "deleted_at" TIMESTAMP WITH TIME ZONE
        `);
    await queryRunner.query(`
            UPDATE product_rating_stats AS stats 
            SET deleted_at = attr.deleted_at
            FROM product_rating_attributes AS attr
            WHERE stats.rating_attribute_id=attr.id
            AND attr.deleted_at IS NOT NULL
        `);
    await queryRunner.query(`
            UPDATE training_rating_stats AS stats 
            SET deleted_at = attr.deleted_at
            FROM training_rating_attributes AS attr
            WHERE stats.rating_attribute_id=attr.id
            AND attr.deleted_at IS NOT NULL
        `);
    await queryRunner.query(`
            UPDATE experience_rating_stats AS stats 
            SET deleted_at = attr.deleted_at
            FROM experience_rating_attributes AS attr
            WHERE stats.rating_attribute_id=attr.id
            AND attr.deleted_at IS NOT NULL
        `);
    await queryRunner.query(`
            UPDATE user_rating_stats AS stats 
            SET deleted_at = attr.deleted_at
            FROM user_rating_attributes AS attr
            WHERE stats.rating_attribute_id=attr.id
            AND attr.deleted_at IS NOT NULL
        `);
    // UPDATE user_rating_stats AS stats
    // SET deleted_at = attr.deleted_at
    // FROM user_rating_attributes AS attr
    // WHERE stats.rating_attribute_id=attr.id
    // AND attr.deleted_at IS NOT NULL
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "user_rating_stats" DROP COLUMN "deleted_at"
        `);
    await queryRunner.query(`
            ALTER TABLE "experience_rating_stats" DROP COLUMN "deleted_at"
        `);
    await queryRunner.query(`
            ALTER TABLE "training_rating_stats" DROP COLUMN "deleted_at"
        `);
    await queryRunner.query(`
            ALTER TABLE "product_rating_stats" DROP COLUMN "deleted_at"
        `);
  }
}
