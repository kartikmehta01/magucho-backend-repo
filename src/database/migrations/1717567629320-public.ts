import { MigrationInterface, QueryRunner } from "typeorm";

export class Public1717567629320 implements MigrationInterface {
    name = 'Public1717567629320'

    public async up(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
            ALTER TABLE "product_docs"
            ADD "order" smallint NOT NULL DEFAULT '1'
        `);
        await queryRunner.query(`
            ALTER TABLE "training_docs"
            ADD "order" smallint NOT NULL DEFAULT '1'
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_docs"
            ADD "order" smallint NOT NULL DEFAULT '1'
        `);
        await queryRunner.query(`
            ALTER TABLE "product_info_sections"
            ALTER COLUMN "order"
            SET DEFAULT '1'
        `);
        await queryRunner.query(`
            ALTER TABLE "training_info_sections"
            ALTER COLUMN "order"
            SET DEFAULT '1'
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_info_sections"
            ALTER COLUMN "order"
            SET DEFAULT '1'
        `);

        await queryRunner.query(`WITH cte as ( SELECT id,experience_id, 
                RANK() OVER ( PARTITION BY experience_id ORDER BY created_at,id) AS rnk
                FROM experience_docs where deleted_at is null)
            UPDATE experience_docs 
            SET "order" = cte.rnk
            FROM cte
            WHERE experience_docs.id = cte.id
        `);

        await queryRunner.query(`WITH cte as ( SELECT id,training_id, 
                RANK() OVER ( PARTITION BY training_id ORDER BY created_at,id) AS rnk
                FROM training_docs where deleted_at is null)
            UPDATE training_docs 
            SET "order" = cte.rnk
            FROM cte
            WHERE training_docs.id = cte.id
        `);

        await queryRunner.query(`WITH cte as ( SELECT id,product_id, 
                RANK() OVER ( PARTITION BY product_id ORDER BY created_at,id) AS rnk
                FROM product_docs where deleted_at is null)
            UPDATE product_docs 
            SET "order" = cte.rnk
            FROM cte
            WHERE product_docs.id = cte.id
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "experience_info_sections"
            ALTER COLUMN "order"
            SET DEFAULT '0'
        `);

        await queryRunner.query(`
            ALTER TABLE "training_info_sections"
            ALTER COLUMN "order"
            SET DEFAULT '0'
        `);
        await queryRunner.query(`
            ALTER TABLE "product_info_sections"
            ALTER COLUMN "order"
            SET DEFAULT '0'
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_docs" DROP COLUMN "order"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_docs" DROP COLUMN "order"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_docs" DROP COLUMN "order"
        `);
    }

}
