import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1718730263259 implements MigrationInterface {
  name = 'Public1718730263259';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `
            DELETE FROM "typeorm_metadata"
            WHERE "type" = $1
                AND "name" = $2
                AND "schema" = $3
        `,
      ['VIEW', 'user_wishlist_view', 'public'],
    );
    await queryRunner.query(`
            DROP VIEW "user_wishlist_view"
        `);
    await queryRunner.query(`
            CREATE VIEW "user_wishlist_view" AS
            SELECT "product_wishlist"."user_id" AS "user_id",
                "product_wishlist"."product_id" AS "asset_id",
                'product' AS "asset_type",
                "product"."name" AS "name",
                "product"."slug" AS "slug",
                "product"."short_description" AS "short_description",
                "product"."display_priority" AS "display_priority",
                "product"."category_id" AS "category_id",
                "product"."company_id" AS "company_id",
                "product"."tags" AS "tags",
                "product"."base_price" AS "booking_price",
                "product"."date_range" AS "date_range",
                "product"."quantity" AS "quantity",
                "product"."ratings_count" AS "ratings_count",
                "product"."avg_rating" AS "avg_rating",
                "category"."name" AS "category_name",
                "category"."slug" AS "category_slug",
                "company"."name" AS "company_name",
                "company"."logo" AS "company_logo",
                "company"."slug" AS "company_slug",
                (
                    SELECT "product_image"."public_url"
                    FROM "product_images" "product_image"
                    WHERE "product"."id" = "product_image"."product_id"
                        AND "product_image"."is_primary" = true
                    LIMIT 1
                ) AS "primary_image_public_url",
                NULL AS "primary_location"
            FROM "product_wishlist" "product_wishlist"
                LEFT JOIN "products" "product" ON "product_wishlist"."product_id" = "product"."id"
                LEFT JOIN "categories" "category" ON "product"."category_id" = "category"."id"
                LEFT JOIN "companies" "company" ON "product"."company_id" = "company"."id"
            WHERE "product"."status" = 'PUBLISHED'
            UNION
            SELECT "experience_wishlist"."user_id" AS "user_id",
                "experience_wishlist"."experience_id" AS "asset_id",
                'experience' AS "asset_type",
                "experience"."name" AS "name",
                "experience"."slug" AS "slug",
                "experience"."short_description" AS "short_description",
                "experience"."display_priority" AS "display_priority",
                "experience"."category_id" AS "category_id",
                "experience"."company_id" AS "company_id",
                "experience"."tags" AS "tags",
                "experience"."booking_price" AS "booking_price",
                "experience"."date_range" AS "date_range",
                "experience"."quantity" AS "quantity",
                "experience"."ratings_count" AS "ratings_count",
                "experience"."avg_rating" AS "avg_rating",
                "category"."name" AS "category_name",
                "category"."slug" AS "category_slug",
                "company"."name" AS "company_name",
                "company"."logo" AS "company_logo",
                "company"."slug" AS "company_slug",
                (
                    SELECT "experience_image"."public_url"
                    FROM "experience_images" "experience_image"
                    WHERE "experience"."id" = "experience_image"."experience_id"
                        AND "experience_image"."is_primary" = true
                    LIMIT 1
                ) AS "primary_image_public_url",
                jsonb_build_object(
                    'name',
                    "experience_location"."name",
                    'address',
                    "experience_location"."address",
                    'lat',
                    "experience_location"."lat",
                    'long',
                    "experience_location"."long",
                    'city',
                    "experience_location"."city",
                    'state',
                    "experience_location"."state"
                ) AS "primary_location"
            FROM "experience_wishlist" "experience_wishlist"
                LEFT JOIN "experiences" "experience" ON "experience_wishlist"."experience_id" = "experience"."id"
                LEFT JOIN "categories" "category" ON "experience"."category_id" = "category"."id"
                LEFT JOIN "companies" "company" ON "experience"."company_id" = "company"."id"
                LEFT JOIN "experience_locations" "experience_location" ON "experience"."id" = "experience_location"."experience_id"
            WHERE "experience"."status" = 'PUBLISHED'
            UNION
            SELECT "training_wishlist"."user_id" AS "user_id",
                "training_wishlist"."training_id" AS "asset_id",
                'training' AS "asset_type",
                "training"."name" AS "name",
                "training"."slug" AS "slug",
                "training"."short_description" AS "short_description",
                "training"."display_priority" AS "display_priority",
                "training"."category_id" AS "category_id",
                "training"."company_id" AS "company_id",
                "training"."tags" AS "tags",
                "training"."booking_price" AS "booking_price",
                "training"."date_range" AS "date_range",
                "training"."quantity" AS "quantity",
                "training"."ratings_count" AS "ratings_count",
                "training"."avg_rating" AS "avg_rating",
                "category"."name" AS "category_name",
                "category"."slug" AS "category_slug",
                "company"."name" AS "company_name",
                "company"."logo" AS "company_logo",
                "company"."slug" AS "company_slug",
                (
                    SELECT "training_image"."public_url"
                    FROM "training_images" "training_image"
                    WHERE "training"."id" = "training_image"."training_id"
                        AND "training_image"."is_primary" = true
                    LIMIT 1
                ) AS "primary_image_public_url",
                jsonb_build_object(
                    'name',
                    "training_location"."name",
                    'address',
                    "training_location"."address",
                    'lat',
                    "training_location"."lat",
                    'long',
                    "training_location"."long",
                    'city',
                    "training_location"."city",
                    'state',
                    "training_location"."state"
                ) AS "primary_location"
            FROM "training_wishlist" "training_wishlist"
                LEFT JOIN "trainings" "training" ON "training_wishlist"."training_id" = "training"."id"
                LEFT JOIN "categories" "category" ON "training"."category_id" = "category"."id"
                LEFT JOIN "companies" "company" ON "training"."company_id" = "company"."id"
                LEFT JOIN "training_locations" "training_location" ON "training"."id" = "training_location"."training_id"
            WHERE "training"."status" = 'PUBLISHED'
        `);
    await queryRunner.query(
      `
            INSERT INTO "typeorm_metadata"(
                    "database",
                    "schema",
                    "table",
                    "type",
                    "name",
                    "value"
                )
            VALUES (DEFAULT, $1, DEFAULT, $2, $3, $4)
        `,
      [
        'public',
        'VIEW',
        'user_wishlist_view',
        'SELECT\n    "product_wishlist"."user_id" AS "user_id",\n    "product_wishlist"."product_id" AS "asset_id",\n    \'product\' AS "asset_type",\n    "product"."name" AS "name",\n    "product"."slug" AS "slug",\n    "product"."short_description" AS "short_description",\n    "product"."display_priority" AS "display_priority",\n    "product"."category_id" AS "category_id",\n    "product"."company_id" AS "company_id",\n    "product"."tags" AS "tags",\n    "product"."base_price" AS "booking_price",\n    "product"."date_range" AS "date_range",\n    "product"."quantity" AS "quantity",\n    "product"."ratings_count" AS "ratings_count",\n    "product"."avg_rating" AS "avg_rating",\n    "category"."name" AS "category_name",\n    "category"."slug" AS "category_slug",\n    "company"."name" AS "company_name",\n    "company"."logo" AS "company_logo",\n    "company"."slug" AS "company_slug",\n    (\n        SELECT "product_image"."public_url"\n        FROM "product_images" "product_image"\n        WHERE "product"."id" = "product_image"."product_id"\n        AND "product_image"."is_primary" = true\n        LIMIT 1\n    ) AS "primary_image_public_url",\n    NULL AS "primary_location"\nFROM\n    "product_wishlist" "product_wishlist"\nLEFT JOIN\n    "products" "product"\n    ON "product_wishlist"."product_id" = "product"."id" \nLEFT JOIN\n    "categories" "category"\n    ON "product"."category_id" = "category"."id"\nLEFT JOIN\n    "companies" "company"\n    ON "product"."company_id" = "company"."id"\nWHERE "product"."status" = \'PUBLISHED\'\n\nUNION\n\nSELECT\n    "experience_wishlist"."user_id" AS "user_id",\n    "experience_wishlist"."experience_id" AS "asset_id",\n    \'experience\' AS "asset_type",\n    "experience"."name" AS "name",\n    "experience"."slug" AS "slug",\n    "experience"."short_description" AS "short_description",\n    "experience"."display_priority" AS "display_priority",\n    "experience"."category_id" AS "category_id",\n    "experience"."company_id" AS "company_id",\n    "experience"."tags" AS "tags",\n    "experience"."booking_price" AS "booking_price",\n    "experience"."date_range" AS "date_range",\n    "experience"."quantity" AS "quantity",\n    "experience"."ratings_count" AS "ratings_count",\n    "experience"."avg_rating" AS "avg_rating",\n    "category"."name" AS "category_name",\n    "category"."slug" AS "category_slug",\n    "company"."name" AS "company_name",\n    "company"."logo" AS "company_logo",\n    "company"."slug" AS "company_slug",\n    (\n        SELECT "experience_image"."public_url"\n        FROM "experience_images" "experience_image"\n        WHERE "experience"."id" = "experience_image"."experience_id"\n        AND "experience_image"."is_primary" = true\n        LIMIT 1\n    ) AS "primary_image_public_url",\n    jsonb_build_object(\n        \'name\', "experience_location"."name",\n        \'address\', "experience_location"."address",\n        \'lat\', "experience_location"."lat",\n        \'long\', "experience_location"."long",\n        \'city\', "experience_location"."city",\n        \'state\', "experience_location"."state"\n    ) AS "primary_location"\n\nFROM\n    "experience_wishlist" "experience_wishlist"\nLEFT JOIN\n    "experiences" "experience"\n    ON "experience_wishlist"."experience_id" = "experience"."id" \nLEFT JOIN\n    "categories" "category"\n    ON "experience"."category_id" = "category"."id"\nLEFT JOIN\n    "companies" "company"\n    ON "experience"."company_id" = "company"."id"\nLEFT JOIN\n    "experience_locations" "experience_location"\n    ON "experience"."id" = "experience_location"."experience_id"\nWHERE "experience"."status" = \'PUBLISHED\'\n\nUNION\n\nSELECT\n    "training_wishlist"."user_id" AS "user_id",\n    "training_wishlist"."training_id" AS "asset_id",\n    \'training\' AS "asset_type",\n    "training"."name" AS "name",\n    "training"."slug" AS "slug",\n    "training"."short_description" AS "short_description",\n    "training"."display_priority" AS "display_priority",\n    "training"."category_id" AS "category_id",\n    "training"."company_id" AS "company_id",\n    "training"."tags" AS "tags",\n    "training"."booking_price" AS "booking_price",\n    "training"."date_range" AS "date_range",\n    "training"."quantity" AS "quantity",\n    "training"."ratings_count" AS "ratings_count",\n    "training"."avg_rating" AS "avg_rating",\n    "category"."name" AS "category_name",\n    "category"."slug" AS "category_slug",\n    "company"."name" AS "company_name",\n    "company"."logo" AS "company_logo",\n    "company"."slug" AS "company_slug",\n    (\n        SELECT "training_image"."public_url"\n        FROM "training_images" "training_image"\n        WHERE "training"."id" = "training_image"."training_id"\n        AND "training_image"."is_primary" = true\n        LIMIT 1\n    ) AS "primary_image_public_url",\n    jsonb_build_object(\n        \'name\', "training_location"."name",\n        \'address\', "training_location"."address",\n        \'lat\', "training_location"."lat",\n        \'long\', "training_location"."long",\n        \'city\', "training_location"."city",\n        \'state\', "training_location"."state"\n    ) AS "primary_location"\nFROM\n    "training_wishlist" "training_wishlist"\nLEFT JOIN\n    "trainings" "training"\n    ON "training_wishlist"."training_id" = "training"."id"\nLEFT JOIN\n    "categories" "category"\n    ON "training"."category_id" = "category"."id"\nLEFT JOIN\n    "companies" "company"\n    ON "training"."company_id" = "company"."id"\nLEFT JOIN\n    "training_locations" "training_location"\n    ON "training"."id" = "training_location"."training_id"\nWHERE "training"."status" = \'PUBLISHED\'',
      ],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {}
}
