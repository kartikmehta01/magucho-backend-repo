import { MigrationInterface, QueryRunner } from 'typeorm';

export class Views1714736410331 implements MigrationInterface {
  name = 'Views1714736410331';

  public async up(queryRunner: QueryRunner): Promise<void> {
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
                AND "product"."status" = 'PUBLISHED'
                LEFT JOIN "categories" "category" ON "product"."category_id" = "category"."id"
                LEFT JOIN "companies" "company" ON "product"."company_id" = "company"."id"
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
                AND "experience"."status" = 'PUBLISHED'
                LEFT JOIN "categories" "category" ON "experience"."category_id" = "category"."id"
                LEFT JOIN "companies" "company" ON "experience"."company_id" = "company"."id"
                LEFT JOIN "experience_locations" "experience_location" ON "experience"."id" = "experience_location"."experience_id"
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
                AND "training"."status" = 'PUBLISHED'
                LEFT JOIN "categories" "category" ON "training"."category_id" = "category"."id"
                LEFT JOIN "companies" "company" ON "training"."company_id" = "company"."id"
                LEFT JOIN "training_locations" "training_location" ON "training"."id" = "training_location"."training_id"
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
        'SELECT\n    "product_wishlist"."user_id" AS "user_id",\n    "product_wishlist"."product_id" AS "asset_id",\n    \'product\' AS "asset_type",\n    "product"."name" AS "name",\n    "product"."slug" AS "slug",\n    "product"."short_description" AS "short_description",\n    "product"."display_priority" AS "display_priority",\n    "product"."category_id" AS "category_id",\n    "product"."company_id" AS "company_id",\n    "product"."tags" AS "tags",\n    "product"."base_price" AS "booking_price",\n    "product"."date_range" AS "date_range",\n    "product"."quantity" AS "quantity",\n    "product"."ratings_count" AS "ratings_count",\n    "product"."avg_rating" AS "avg_rating",\n    "category"."name" AS "category_name",\n    "category"."slug" AS "category_slug",\n    "company"."name" AS "company_name",\n    "company"."logo" AS "company_logo",\n    "company"."slug" AS "company_slug",\n    (\n        SELECT "product_image"."public_url"\n        FROM "product_images" "product_image"\n        WHERE "product"."id" = "product_image"."product_id"\n        AND "product_image"."is_primary" = true\n        LIMIT 1\n    ) AS "primary_image_public_url",\n    NULL AS "primary_location"\nFROM\n    "product_wishlist" "product_wishlist"\nLEFT JOIN\n    "products" "product"\n    ON "product_wishlist"."product_id" = "product"."id" AND "product"."status" = \'PUBLISHED\'\nLEFT JOIN\n    "categories" "category"\n    ON "product"."category_id" = "category"."id"\nLEFT JOIN\n    "companies" "company"\n    ON "product"."company_id" = "company"."id"\n\nUNION\n\nSELECT\n    "experience_wishlist"."user_id" AS "user_id",\n    "experience_wishlist"."experience_id" AS "asset_id",\n    \'experience\' AS "asset_type",\n    "experience"."name" AS "name",\n    "experience"."slug" AS "slug",\n    "experience"."short_description" AS "short_description",\n    "experience"."display_priority" AS "display_priority",\n    "experience"."category_id" AS "category_id",\n    "experience"."company_id" AS "company_id",\n    "experience"."tags" AS "tags",\n    "experience"."booking_price" AS "booking_price",\n    "experience"."date_range" AS "date_range",\n    "experience"."quantity" AS "quantity",\n    "experience"."ratings_count" AS "ratings_count",\n    "experience"."avg_rating" AS "avg_rating",\n    "category"."name" AS "category_name",\n    "category"."slug" AS "category_slug",\n    "company"."name" AS "company_name",\n    "company"."logo" AS "company_logo",\n    "company"."slug" AS "company_slug",\n    (\n        SELECT "experience_image"."public_url"\n        FROM "experience_images" "experience_image"\n        WHERE "experience"."id" = "experience_image"."experience_id"\n        AND "experience_image"."is_primary" = true\n        LIMIT 1\n    ) AS "primary_image_public_url",\n    jsonb_build_object(\n        \'name\', "experience_location"."name",\n        \'address\', "experience_location"."address",\n        \'lat\', "experience_location"."lat",\n        \'long\', "experience_location"."long",\n        \'city\', "experience_location"."city",\n        \'state\', "experience_location"."state"\n    ) AS "primary_location"\n\nFROM\n    "experience_wishlist" "experience_wishlist"\nLEFT JOIN\n    "experiences" "experience"\n    ON "experience_wishlist"."experience_id" = "experience"."id" AND "experience"."status" = \'PUBLISHED\'\nLEFT JOIN\n    "categories" "category"\n    ON "experience"."category_id" = "category"."id"\nLEFT JOIN\n    "companies" "company"\n    ON "experience"."company_id" = "company"."id"\nLEFT JOIN\n    "experience_locations" "experience_location"\n    ON "experience"."id" = "experience_location"."experience_id"\n\nUNION\n\nSELECT\n    "training_wishlist"."user_id" AS "user_id",\n    "training_wishlist"."training_id" AS "asset_id",\n    \'training\' AS "asset_type",\n    "training"."name" AS "name",\n    "training"."slug" AS "slug",\n    "training"."short_description" AS "short_description",\n    "training"."display_priority" AS "display_priority",\n    "training"."category_id" AS "category_id",\n    "training"."company_id" AS "company_id",\n    "training"."tags" AS "tags",\n    "training"."booking_price" AS "booking_price",\n    "training"."date_range" AS "date_range",\n    "training"."quantity" AS "quantity",\n    "training"."ratings_count" AS "ratings_count",\n    "training"."avg_rating" AS "avg_rating",\n    "category"."name" AS "category_name",\n    "category"."slug" AS "category_slug",\n    "company"."name" AS "company_name",\n    "company"."logo" AS "company_logo",\n    "company"."slug" AS "company_slug",\n    (\n        SELECT "training_image"."public_url"\n        FROM "training_images" "training_image"\n        WHERE "training"."id" = "training_image"."training_id"\n        AND "training_image"."is_primary" = true\n        LIMIT 1\n    ) AS "primary_image_public_url",\n    jsonb_build_object(\n        \'name\', "training_location"."name",\n        \'address\', "training_location"."address",\n        \'lat\', "training_location"."lat",\n        \'long\', "training_location"."long",\n        \'city\', "training_location"."city",\n        \'state\', "training_location"."state"\n    ) AS "primary_location"\nFROM\n    "training_wishlist" "training_wishlist"\nLEFT JOIN\n    "trainings" "training"\n    ON "training_wishlist"."training_id" = "training"."id" AND "training"."status" = \'PUBLISHED\'\nLEFT JOIN\n    "categories" "category"\n    ON "training"."category_id" = "category"."id"\nLEFT JOIN\n    "companies" "company"\n    ON "training"."company_id" = "company"."id"\nLEFT JOIN\n    "training_locations" "training_location"\n    ON "training"."id" = "training_location"."training_id"',
      ],
    );
    await queryRunner.query(`
            CREATE VIEW "company_ratings_view" AS
            SELECT "product"."company_id" AS "company_id",
                SUM("product"."ratings_sum") AS "ratings_sum",
                SUM("product"."ratings_count") AS "ratings_count"
            FROM "products" "product"
            GROUP BY "product"."company_id"
            UNION
            SELECT "experience"."company_id" AS "company_id",
                SUM("experience"."ratings_sum") AS "ratings_sum",
                SUM("experience"."ratings_count") AS "ratings_count"
            FROM "experiences" "experience"
            GROUP BY "experience"."company_id"
            UNION
            SELECT "training"."company_id" AS "company_id",
                SUM("training"."ratings_sum") AS "ratings_sum",
                SUM("training"."ratings_count") AS "ratings_count"
            FROM "trainings" "training"
            GROUP BY "training"."company_id"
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
        'company_ratings_view',
        'SELECT\n    "product"."company_id" AS "company_id",\n    SUM("product"."ratings_sum") AS "ratings_sum",\n    SUM("product"."ratings_count") AS "ratings_count"\nFROM\n    "products" "product"\nGROUP BY\n    "product"."company_id"\n\nUNION\n\nSELECT\n    "experience"."company_id" AS "company_id",\n    SUM("experience"."ratings_sum") AS "ratings_sum",\n    SUM("experience"."ratings_count") AS "ratings_count"\nFROM\n    "experiences" "experience"\nGROUP BY\n    "experience"."company_id"\n\nUNION\n\nSELECT\n    "training"."company_id" AS "company_id",\n    SUM("training"."ratings_sum") AS "ratings_sum",\n    SUM("training"."ratings_count") AS "ratings_count"\nFROM\n    "trainings" "training"\nGROUP BY\n    "training"."company_id"',
      ],
    );
    await queryRunner.query(`
            CREATE VIEW "website_search_view" AS
            SELECT "product"."id" AS "asset_id",
                'product' AS "asset_type",
                "product"."name" AS "name",
                "product"."slug" AS "slug",
                "product"."tags" AS "tags",
                "category"."name" AS "category_name",
                "company"."display_name" AS "company_name"
            FROM "products" "product"
                LEFT JOIN "categories" "category" ON "product"."category_id" = "category"."id"
                LEFT JOIN "companies" "company" ON "product"."company_id" = "company"."id"
            WHERE "product"."status" = 'PUBLISHED'
            UNION
            SELECT "experience"."id" AS "asset_id",
                'experience' AS "asset_type",
                "experience"."name" AS "name",
                "experience"."slug" AS "slug",
                "experience"."tags" AS "tags",
                "category"."name" AS "category_name",
                "company"."display_name" AS "company_name"
            FROM "experiences" "experience"
                LEFT JOIN "categories" "category" ON "experience"."category_id" = "category"."id"
                LEFT JOIN "companies" "company" ON "experience"."company_id" = "company"."id"
            WHERE "experience"."status" = 'PUBLISHED'
            UNION
            SELECT "training"."id" AS "asset_id",
                'training' AS "asset_type",
                "training"."name" AS "name",
                "training"."slug" AS "slug",
                "training"."tags" AS "tags",
                "category"."name" AS "category_name",
                "company"."display_name" AS "company_name"
            FROM "trainings" "training"
                LEFT JOIN "categories" "category" ON "training"."category_id" = "category"."id"
                LEFT JOIN "companies" "company" ON "training"."company_id" = "company"."id"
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
        'website_search_view',
        'SELECT\n    "product"."id" AS "asset_id",\n    \'product\' AS "asset_type",\n    "product"."name" AS "name",\n    "product"."slug" AS "slug",\n    "product"."tags" AS "tags",\n    "category"."name" AS "category_name",\n    "company"."display_name" AS "company_name"\nFROM\n    "products" "product"\nLEFT JOIN\n    "categories" "category"\n    ON "product"."category_id" = "category"."id"\nLEFT JOIN\n    "companies" "company"\n    ON "product"."company_id" = "company"."id"\nWHERE "product"."status" = \'PUBLISHED\' \n\nUNION\n\nSELECT\n    "experience"."id" AS "asset_id",\n    \'experience\' AS "asset_type",\n    "experience"."name" AS "name",\n    "experience"."slug" AS "slug",\n    "experience"."tags" AS "tags",\n    "category"."name" AS "category_name",\n    "company"."display_name" AS "company_name"\nFROM\n    "experiences" "experience"\nLEFT JOIN\n    "categories" "category"\n    ON "experience"."category_id" = "category"."id"\nLEFT JOIN\n    "companies" "company"\n    ON "experience"."company_id" = "company"."id"\nWHERE "experience"."status" = \'PUBLISHED\' \n\nUNION\n\nSELECT\n    "training"."id" AS "asset_id",\n    \'training\' AS "asset_type",\n    "training"."name" AS "name",\n    "training"."slug" AS "slug",\n    "training"."tags" AS "tags",\n    "category"."name" AS "category_name",\n    "company"."display_name" AS "company_name"\nFROM\n    "trainings" "training"\nLEFT JOIN\n    "categories" "category"\n    ON "training"."category_id" = "category"."id"\nLEFT JOIN\n    "companies" "company"\n    ON "training"."company_id" = "company"."id"\nWHERE "training"."status" = \'PUBLISHED\'',
      ],
    );
    await queryRunner.query(`
            CREATE VIEW "transaction_view" AS
            SELECT "booking"."id" AS "id",
                "booking"."created_at" AS "created_at",
                "booking"."invoice_date" AS "available_on",
                'Booking' AS "transaction_type",
                "booking"."total" AS "total",
                "booking"."net_pg_fee" AS "net_pg_fee",
                "booking"."net_commission" AS "net_commission",
                "booking"."asset_name" AS "description",
                "booking"."company_id" AS "company_id",
                "booking"."payout_id" AS "payout_id",
                "booking"."booking_number" AS "booking_number",
                "booking"."billing_first_name" AS "billing_first_name",
                "booking"."billing_last_name" AS "billing_last_name",
                CONCAT("user"."first_name", ' ', "user"."last_name") AS "user_full_name",
                (
                    "payout"."id" is NOT Null
                    AND "payout"."status" = 'PROCESSED'
                ) as "is_settled"
            FROM "bookings" "booking"
                LEFT JOIN "payouts" "payout" ON "booking"."payout_id" = "payout"."id"
                JOIN "users" "user" ON "booking"."user_id" = "user"."id"
            WHERE "booking"."deleted_at" IS NULL
                AND "booking"."status" IN ('COMPLETED', 'CANCELLED', 'REFUNDED')
            UNION
            SELECT "refund"."id" AS "id",
                "refund"."created_at" AS "created_at",
                "booking"."invoice_date" AS "available_on",
                'Refund' AS "transaction_type",
                "refund"."refund_amount" AS "total",
                NULL AS "net_pg_fee",
                NULL AS "net_commission",
                "booking"."asset_name" AS "description",
                "booking"."company_id" AS "company_id",
                "refund"."payout_id" AS "payout_id",
                "booking"."booking_number" AS "booking_number",
                "booking"."billing_first_name" AS "billing_first_name",
                "booking"."billing_last_name" AS "billing_last_name",
                CONCAT("user"."first_name", ' ', "user"."last_name") AS "user_full_name",
                (
                    "payout"."id" is NOT Null
                    AND "payout"."status" = 'PROCESSED'
                ) as "is_settled"
            FROM "refunds" "refund"
                LEFT JOIN "bookings" "booking" ON "refund"."booking_id" = "booking"."id"
                LEFT JOIN "payouts" "payout" ON "refund"."payout_id" = "payout"."id"
                JOIN "users" "user" ON "booking"."user_id" = "user"."id"
            WHERE "refund"."deleted_at" IS NULL
                AND "refund"."status" = 'PROCESSED'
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
        'transaction_view',
        'SELECT\n  "booking"."id" AS "id",\n  "booking"."created_at" AS "created_at",\n  "booking"."invoice_date" AS "available_on",\n  \'Booking\' AS "transaction_type",\n  "booking"."total" AS "total",\n  "booking"."net_pg_fee" AS "net_pg_fee",\n  "booking"."net_commission" AS "net_commission",\n  "booking"."asset_name" AS "description",\n  "booking"."company_id" AS "company_id",\n  "booking"."payout_id" AS "payout_id",\n  "booking"."booking_number" AS "booking_number",\n  "booking"."billing_first_name" AS "billing_first_name",\n  "booking"."billing_last_name" AS "billing_last_name",\n  CONCAT("user"."first_name",\' \',"user"."last_name") AS "user_full_name",\n  ("payout"."id" is NOT Null AND "payout"."status" = \'PROCESSED\') as "is_settled"\nFROM\n  "bookings" "booking"\nLEFT JOIN\n  "payouts" "payout"\n  ON "booking"."payout_id" = "payout"."id"\nJOIN \n  "users" "user"\n  ON "booking"."user_id" = "user"."id"\nWHERE \n  "booking"."deleted_at" IS NULL\n  AND "booking"."status" IN (\'COMPLETED\', \'CANCELLED\', \'REFUNDED\')\n\n\nUNION\n\nSELECT\n  "refund"."id" AS "id",\n  "refund"."created_at" AS "created_at",\n  "booking"."invoice_date" AS "available_on",\n  \'Refund\' AS "transaction_type",\n  "refund"."refund_amount" AS "total",\n  NULL AS "net_pg_fee",\n  NULL AS "net_commission",\n  "booking"."asset_name" AS "description",\n  "booking"."company_id" AS "company_id",\n  "refund"."payout_id" AS "payout_id",\n  "booking"."booking_number" AS "booking_number",\n  "booking"."billing_first_name" AS "billing_first_name",\n  "booking"."billing_last_name" AS "billing_last_name",\n  CONCAT("user"."first_name",\' \',"user"."last_name") AS "user_full_name",\n  ("payout"."id" is NOT Null AND "payout"."status" = \'PROCESSED\') as "is_settled"\nFROM\n  "refunds" "refund"\nLEFT JOIN\n  "bookings" "booking"\n  ON "refund"."booking_id" = "booking"."id"\nLEFT JOIN\n  "payouts" "payout"\n  ON "refund"."payout_id" = "payout"."id"\nJOIN \n  "users" "user"\n  ON "booking"."user_id" = "user"."id"\nWHERE \n  "refund"."deleted_at" IS NULL\n  AND "refund"."status" = \'PROCESSED\'',
      ],
    );
    await queryRunner.query(`
            CREATE VIEW "referral_view" AS
            SELECT "training_referral"."id" AS "id",
                "training_referral"."user_id" AS "user_id",
                "training_referral"."training_id" AS "asset_id",
                'training' AS "asset_type",
                "training_referral"."message" AS "message",
                "training_referral"."source" AS "source",
                "training_referral"."request_status" AS "request_status",
                "training"."company_id" AS "company_id",
                "training_referral"."updated_at" AS "updated_at",
                "training"."name" AS "asset_name",
                "training"."slug" AS "slug",
                "user"."first_name" AS "first_name",
                "user"."last_name" AS "last_name",
                "training_referral"."email" AS "email",
                (
                    SELECT "training_image"."public_url"
                    FROM "training_images" "training_image"
                    WHERE "training"."id" = "training_image"."training_id"
                        AND "training_image"."is_primary" = true
                    LIMIT 1
                ) AS "primary_image_public_url"
            FROM "training_referrals" "training_referral"
                LEFT JOIN "trainings" "training" ON "training_referral"."training_id" = "training"."id"
                LEFT JOIN "users" "user" ON "training_referral"."email" = "user"."email"
            WHERE "training_referral"."deleted_at" IS NULL
            UNION
            SELECT "product_referral"."id" AS "id",
                "product_referral"."user_id" AS "user_id",
                "product_referral"."product_id" AS "asset_id",
                'product' AS "asset_type",
                "product_referral"."message" AS "message",
                "product_referral"."source" AS "source",
                "product_referral"."request_status" AS "request_status",
                "product"."company_id" AS "company_id",
                "product_referral"."updated_at" AS "updated_at",
                "product"."name" AS "asset_name",
                "product"."slug" AS "slug",
                "user"."first_name" AS "first_name",
                "user"."last_name" AS "last_name",
                "product_referral"."email" AS "email",
                (
                    SELECT "product_image"."public_url"
                    FROM "product_images" "product_image"
                    WHERE "product"."id" = "product_image"."product_id"
                        AND "product_image"."is_primary" = true
                    LIMIT 1
                ) AS "primary_image_public_url"
            FROM "product_referrals" "product_referral"
                LEFT JOIN "products" "product" ON "product_referral"."product_id" = "product"."id"
                LEFT JOIN "users" "user" ON "product_referral"."email" = "user"."email"
            WHERE "product_referral"."deleted_at" IS NULL
            UNION
            SELECT "experience_referral"."id" AS "id",
                "experience_referral"."user_id" AS "user_id",
                "experience_referral"."experience_id" AS "asset_id",
                'experience' AS "asset_type",
                "experience_referral"."message" AS "message",
                "experience_referral"."source" AS "source",
                "experience_referral"."request_status" AS "request_status",
                "experience"."company_id" AS "company_id",
                "experience_referral"."updated_at" AS "updated_at",
                "experience"."name" AS "asset_name",
                "experience"."slug" AS "slug",
                "user"."first_name" AS "first_name",
                "user"."last_name" AS "last_name",
                "experience_referral"."email" AS "email",
                (
                    SELECT "experience_image"."public_url"
                    FROM "experience_images" "experience_image"
                    WHERE "experience"."id" = "experience_image"."experience_id"
                        AND "experience_image"."is_primary" = true
                    LIMIT 1
                ) AS "primary_image_public_url"
            FROM "experience_referrals" "experience_referral"
                LEFT JOIN "experiences" "experience" ON "experience_referral"."experience_id" = "experience"."id"
                LEFT JOIN "users" "user" ON "experience_referral"."email" = "user"."email"
            WHERE "experience_referral"."deleted_at" IS NULL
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
        'referral_view',
        'SELECT\n    "training_referral"."id" AS "id",\n    "training_referral"."user_id" AS "user_id",\n    "training_referral"."training_id" AS "asset_id",\n    \'training\' AS "asset_type",\n    "training_referral"."message" AS "message",\n    "training_referral"."source" AS "source",\n    "training_referral"."request_status" AS "request_status",\n    "training"."company_id" AS "company_id",\n    "training_referral"."updated_at" AS "updated_at",\n    "training"."name" AS "asset_name",\n    "training"."slug" AS "slug",\n    "user"."first_name" AS "first_name",\n    "user"."last_name" AS "last_name",\n    "training_referral"."email" AS "email",\n    (\n        SELECT "training_image"."public_url"\n        FROM "training_images" "training_image"\n        WHERE "training"."id" = "training_image"."training_id"\n        AND "training_image"."is_primary" = true\n        LIMIT 1\n    ) AS "primary_image_public_url"\nFROM\n    "training_referrals" "training_referral"\nLEFT JOIN\n    "trainings" "training"\n    ON "training_referral"."training_id" = "training"."id"\nLEFT JOIN\n    "users" "user"\n    ON "training_referral"."email" = "user"."email"\nWHERE "training_referral"."deleted_at" IS NULL\n\nUNION\n\nSELECT\n    "product_referral"."id" AS "id",\n    "product_referral"."user_id" AS "user_id",\n    "product_referral"."product_id" AS "asset_id",\n    \'product\' AS "asset_type",\n    "product_referral"."message" AS "message",\n    "product_referral"."source" AS "source",\n    "product_referral"."request_status" AS "request_status",\n    "product"."company_id" AS "company_id",\n    "product_referral"."updated_at" AS "updated_at",\n    "product"."name" AS "asset_name",\n    "product"."slug" AS "slug",\n    "user"."first_name" AS "first_name",\n    "user"."last_name" AS "last_name",\n    "product_referral"."email" AS "email",\n    (\n        SELECT "product_image"."public_url"\n        FROM "product_images" "product_image"\n        WHERE "product"."id" = "product_image"."product_id"\n        AND "product_image"."is_primary" = true\n        LIMIT 1\n    ) AS "primary_image_public_url"\n\nFROM\n    "product_referrals" "product_referral"\nLEFT JOIN\n    "products" "product"\n    ON "product_referral"."product_id" = "product"."id"\nLEFT JOIN\n    "users" "user"\n    ON "product_referral"."email" = "user"."email"\nWHERE "product_referral"."deleted_at" IS NULL\n\nUNION\n\nSELECT\n    "experience_referral"."id" AS "id",\n    "experience_referral"."user_id" AS "user_id",\n    "experience_referral"."experience_id" AS "asset_id",\n    \'experience\' AS "asset_type",\n    "experience_referral"."message" AS "message",\n    "experience_referral"."source" AS "source",\n    "experience_referral"."request_status" AS "request_status",\n    "experience"."company_id" AS "company_id",\n    "experience_referral"."updated_at" AS "updated_at",\n    "experience"."name" AS "asset_name",\n    "experience"."slug" AS "slug",\n    "user"."first_name" AS "first_name",\n    "user"."last_name" AS "last_name",\n    "experience_referral"."email" AS "email",\n    (\n        SELECT "experience_image"."public_url"\n        FROM "experience_images" "experience_image"\n        WHERE "experience"."id" = "experience_image"."experience_id"\n        AND "experience_image"."is_primary" = true\n        LIMIT 1\n    ) AS "primary_image_public_url"\nFROM\n    "experience_referrals" "experience_referral"\nLEFT JOIN\n    "experiences" "experience"\n    ON "experience_referral"."experience_id" = "experience"."id"\nLEFT JOIN\n    "users" "user"\n    ON "experience_referral"."email" = "user"."email"\nWHERE "experience_referral"."deleted_at" IS NULL',
      ],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `
            DELETE FROM "typeorm_metadata"
            WHERE "type" = $1
                AND "name" = $2
                AND "schema" = $3
        `,
      ['VIEW', 'referral_view', 'public'],
    );
    await queryRunner.query(`
            DROP VIEW "referral_view"
        `);
    await queryRunner.query(
      `
            DELETE FROM "typeorm_metadata"
            WHERE "type" = $1
                AND "name" = $2
                AND "schema" = $3
        `,
      ['VIEW', 'transaction_view', 'public'],
    );
    await queryRunner.query(`
            DROP VIEW "transaction_view"
        `);
    await queryRunner.query(
      `
            DELETE FROM "typeorm_metadata"
            WHERE "type" = $1
                AND "name" = $2
                AND "schema" = $3
        `,
      ['VIEW', 'website_search_view', 'public'],
    );
    await queryRunner.query(`
            DROP VIEW "website_search_view"
        `);
    await queryRunner.query(
      `
            DELETE FROM "typeorm_metadata"
            WHERE "type" = $1
                AND "name" = $2
                AND "schema" = $3
        `,
      ['VIEW', 'company_ratings_view', 'public'],
    );
    await queryRunner.query(`
            DROP VIEW "company_ratings_view"
        `);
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
  }
}
