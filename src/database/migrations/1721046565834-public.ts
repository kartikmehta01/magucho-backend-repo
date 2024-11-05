import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1721046565834 implements MigrationInterface {
  name = 'Public1721046565834';

  public async up(queryRunner: QueryRunner): Promise<void> {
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
                "payout"."payout_number" AS "payout_number",
                "booking"."booking_number" AS "booking_number",
                "booking"."billing_first_name" AS "billing_first_name",
                "booking"."billing_last_name" AS "billing_last_name",
                CONCAT("user"."first_name", ' ', "user"."last_name") AS "user_full_name",
                (
                    "payout"."id" is NOT Null
                    AND "payout"."status" = 'PROCESSED'
                ) as "is_settled",
                json_agg(
                    json_build_object(
                        'id',
                        "booking_total"."id",
                        'bookingId',
                        "booking_total"."booking_id",
                        'type',
                        "booking_total"."type",
                        'description',
                        "booking_total"."description",
                        'rate',
                        "booking_total"."rate",
                        'amount',
                        "booking_total"."amount",
                        'billerId',
                        "booking_total"."biller_id"
                    )
                )::jsonb AS "booking_totals",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'TAX' THEN "booking_total"."amount"
                        ELSE 0
                    END
                ) AS "net_taxes",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'SUB_TOTAL' THEN "booking_total"."amount"
                        ELSE 0
                    END
                ) AS "sub_total",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'COMMISSION' THEN "booking_total"."amount"
                        ELSE 0
                    END
                ) AS "commission",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'COMMISSION_TAX' THEN "booking_total"."amount"
                        ELSE 0
                    END
                ) AS "commission_tax",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'PG_FEE' THEN "booking_total"."amount"
                        ELSE 0
                    END
                ) AS "pg_fee",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'PG_FEE_TAX' THEN "booking_total"."amount"
                        ELSE 0
                    END
                ) AS "pg_fee_tax",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'TCS' THEN "booking_total"."amount"
                        ELSE 0
                    END
                ) AS "tcs"
            FROM "bookings" "booking"
                LEFT JOIN "payouts" "payout" ON "booking"."payout_id" = "payout"."id"
                LEFT JOIN "booking_totals" "booking_total" ON "booking"."id" = "booking_total"."booking_id"
                JOIN "users" "user" ON "booking"."user_id" = "user"."id"
            WHERE "booking"."deleted_at" IS NULL
                AND "booking"."status" IN (
                    'COMPLETED',
                    'CANCELLED',
                    'REFUNDED',
                    'CONFIRMED',
                    'NO_SHOW',
                    'STARTED'
                )
            GROUP BY "booking"."id",
                "booking"."invoice_date",
                "booking"."asset_name",
                "booking"."company_id",
                "booking"."booking_number",
                "booking"."billing_first_name",
                "booking"."billing_last_name",
                "user"."first_name",
                "user"."last_name",
                "payout"."id"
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
                "payout"."payout_number" AS "payout_number",
                "booking"."booking_number" AS "booking_number",
                "booking"."billing_first_name" AS "billing_first_name",
                "booking"."billing_last_name" AS "billing_last_name",
                CONCAT("user"."first_name", ' ', "user"."last_name") AS "user_full_name",
                (
                    "payout"."id" is NOT Null
                    AND "payout"."status" = 'PROCESSED'
                ) as "is_settled",
                json_agg(
                    json_build_object(
                        'id',
                        "refund_total"."id",
                        'refundId',
                        "refund_total"."refund_id",
                        'type',
                        "refund_total"."type",
                        'description',
                        "refund_total"."description",
                        'rate',
                        "refund_total"."rate",
                        'amount',
                        "refund_total"."amount",
                        'billerId',
                        "refund_total"."biller_id"
                    )
                )::jsonb AS "booking_totals",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'TAX' THEN "refund_total"."amount"
                        ELSE 0
                    END
                ) AS "net_taxes",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'SUB_TOTAL' THEN "refund_total"."amount"
                        ELSE 0
                    END
                ) AS "sub_total",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'COMMISSION' THEN "refund_total"."amount"
                        ELSE 0
                    END
                ) AS "commission",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'COMMISSION_TAX' THEN "refund_total"."amount"
                        ELSE 0
                    END
                ) AS "commission_tax",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'PG_FEE' THEN "refund_total"."amount"
                        ELSE 0
                    END
                ) AS "pg_fee",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'PG_FEE_TAX' THEN "refund_total"."amount"
                        ELSE 0
                    END
                ) AS "pg_fee_tax",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'TCS' THEN "refund_total"."amount"
                        ELSE 0
                    END
                ) AS "tcs"
            FROM "refunds" "refund"
                LEFT JOIN "bookings" "booking" ON "refund"."booking_id" = "booking"."id"
                LEFT JOIN "refund_totals" "refund_total" ON "refund"."id" = "refund_total"."refund_id"
                LEFT JOIN "payouts" "payout" ON "refund"."payout_id" = "payout"."id"
                JOIN "users" "user" ON "booking"."user_id" = "user"."id"
            WHERE "refund"."deleted_at" IS NULL
                AND "refund"."status" = 'PROCESSED'
            GROUP BY "refund"."id",
                "booking"."invoice_date",
                "booking"."asset_name",
                "booking"."company_id",
                "booking"."booking_number",
                "booking"."billing_first_name",
                "booking"."billing_last_name",
                "user"."first_name",
                "user"."last_name",
                "payout"."id"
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
        'SELECT\n  "booking"."id" AS "id",\n  "booking"."created_at" AS "created_at",\n  "booking"."invoice_date" AS "available_on",\n  \'Booking\' AS "transaction_type",\n  "booking"."total" AS "total",\n  "booking"."net_pg_fee" AS "net_pg_fee",\n  "booking"."net_commission" AS "net_commission",\n  "booking"."asset_name" AS "description",\n  "booking"."company_id" AS "company_id",\n  "booking"."payout_id" AS "payout_id",\n  "payout"."payout_number" AS "payout_number",\n  "booking"."booking_number" AS "booking_number",\n  "booking"."billing_first_name" AS "billing_first_name",\n  "booking"."billing_last_name" AS "billing_last_name",\n  CONCAT("user"."first_name",\' \',"user"."last_name") AS "user_full_name",\n  ("payout"."id" is NOT Null AND "payout"."status" = \'PROCESSED\') as "is_settled",\n  json_agg(json_build_object(\n    \'id\', "booking_total"."id",\n    \'bookingId\', "booking_total"."booking_id",\n    \'type\', "booking_total"."type",\n    \'description\', "booking_total"."description",\n    \'rate\', "booking_total"."rate",\n    \'amount\', "booking_total"."amount",\n    \'billerId\', "booking_total"."biller_id"\n  ))::jsonb AS "booking_totals",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'TAX\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "net_taxes",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'SUB_TOTAL\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "sub_total",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'COMMISSION\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "commission",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'COMMISSION_TAX\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "commission_tax",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'PG_FEE\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "pg_fee",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'PG_FEE_TAX\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "pg_fee_tax",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'TCS\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "tcs"\n  \n\nFROM\n  "bookings" "booking"\nLEFT JOIN\n  "payouts" "payout"\n  ON "booking"."payout_id" = "payout"."id"\nLEFT JOIN\n  "booking_totals" "booking_total"\n  ON "booking"."id" = "booking_total"."booking_id"\nJOIN \n  "users" "user"\n  ON "booking"."user_id" = "user"."id"\nWHERE \n  "booking"."deleted_at" IS NULL\n  AND "booking"."status" IN (\'COMPLETED\', \'CANCELLED\', \'REFUNDED\',\'CONFIRMED\',\'NO_SHOW\',\'STARTED\')\nGROUP BY\n  "booking"."id",\n  "booking"."invoice_date",\n  "booking"."asset_name",\n  "booking"."company_id",\n  "booking"."booking_number",\n  "booking"."billing_first_name",\n  "booking"."billing_last_name",\n  "user"."first_name",\n  "user"."last_name",\n  "payout"."id"\n\n\nUNION\n\nSELECT\n  "refund"."id" AS "id",\n  "refund"."created_at" AS "created_at",\n  "booking"."invoice_date" AS "available_on",\n  \'Refund\' AS "transaction_type",\n  "refund"."refund_amount" AS "total",\n  NULL AS "net_pg_fee",\n  NULL AS "net_commission",\n  "booking"."asset_name" AS "description",\n  "booking"."company_id" AS "company_id",\n  "refund"."payout_id" AS "payout_id",\n  "payout"."payout_number" AS "payout_number",\n  "booking"."booking_number" AS "booking_number",\n  "booking"."billing_first_name" AS "billing_first_name",\n  "booking"."billing_last_name" AS "billing_last_name",\n  CONCAT("user"."first_name",\' \',"user"."last_name") AS "user_full_name",\n  ("payout"."id" is NOT Null AND "payout"."status" = \'PROCESSED\') as "is_settled",\n  json_agg(json_build_object(\n    \'id\', "refund_total"."id",\n    \'refundId\', "refund_total"."refund_id",\n    \'type\', "refund_total"."type",\n    \'description\', "refund_total"."description",\n    \'rate\', "refund_total"."rate",\n    \'amount\', "refund_total"."amount",\n    \'billerId\', "refund_total"."biller_id"\n  ))::jsonb AS "booking_totals",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'TAX\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "net_taxes",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'SUB_TOTAL\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "sub_total",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'COMMISSION\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "commission",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'COMMISSION_TAX\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "commission_tax",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'PG_FEE\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "pg_fee",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'PG_FEE_TAX\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "pg_fee_tax",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'TCS\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "tcs"\n\nFROM\n  "refunds" "refund"\nLEFT JOIN\n  "bookings" "booking"\n  ON "refund"."booking_id" = "booking"."id"\nLEFT JOIN\n  "refund_totals" "refund_total"\n  ON "refund"."id" = "refund_total"."refund_id"\nLEFT JOIN\n  "payouts" "payout"\n  ON "refund"."payout_id" = "payout"."id"\nJOIN \n  "users" "user"\n  ON "booking"."user_id" = "user"."id"\nWHERE \n  "refund"."deleted_at" IS NULL\n  AND "refund"."status" = \'PROCESSED\'\nGROUP BY\n  "refund"."id",\n  "booking"."invoice_date",\n  "booking"."asset_name",\n  "booking"."company_id",\n  "booking"."booking_number",\n  "booking"."billing_first_name",\n  "booking"."billing_last_name",\n  "user"."first_name",\n  "user"."last_name",\n  "payout"."id"',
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
      ['VIEW', 'transaction_view', 'public'],
    );
    await queryRunner.query(`
            DROP VIEW "transaction_view"
        `);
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
                "payout"."payout_number" AS "payout_number",
                "booking"."booking_number" AS "booking_number",
                "booking"."billing_first_name" AS "billing_first_name",
                "booking"."billing_last_name" AS "billing_last_name",
                CONCAT("user"."first_name", ' ', "user"."last_name") AS "user_full_name",
                (
                    "payout"."id" is NOT Null
                    AND "payout"."status" = 'PROCESSED'
                ) as "is_settled",
                json_agg(
                    json_build_object(
                        'id',
                        "booking_total"."id",
                        'bookingId',
                        "booking_total"."booking_id",
                        'type',
                        "booking_total"."type",
                        'description',
                        "booking_total"."description",
                        'rate',
                        "booking_total"."rate",
                        'amount',
                        "booking_total"."amount",
                        'billerId',
                        "booking_total"."biller_id"
                    )
                )::jsonb AS "booking_totals",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'TAX' THEN "booking_total"."amount"
                        ELSE 0
                    END
                ) AS "net_taxes"
            FROM "bookings" "booking"
                LEFT JOIN "payouts" "payout" ON "booking"."payout_id" = "payout"."id"
                LEFT JOIN "booking_totals" "booking_total" ON "booking"."id" = "booking_total"."booking_id"
                JOIN "users" "user" ON "booking"."user_id" = "user"."id"
            WHERE "booking"."deleted_at" IS NULL
                AND "booking"."status" IN (
                    'COMPLETED',
                    'CANCELLED',
                    'REFUNDED',
                    'CONFIRMED',
                    'NO_SHOW',
                    'STARTED'
                )
            GROUP BY "booking"."id",
                "booking"."invoice_date",
                "booking"."asset_name",
                "booking"."company_id",
                "booking"."booking_number",
                "booking"."billing_first_name",
                "booking"."billing_last_name",
                "user"."first_name",
                "user"."last_name",
                "payout"."id"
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
                "payout"."payout_number" AS "payout_number",
                "booking"."booking_number" AS "booking_number",
                "booking"."billing_first_name" AS "billing_first_name",
                "booking"."billing_last_name" AS "billing_last_name",
                CONCAT("user"."first_name", ' ', "user"."last_name") AS "user_full_name",
                (
                    "payout"."id" is NOT Null
                    AND "payout"."status" = 'PROCESSED'
                ) as "is_settled",
                json_agg(
                    json_build_object(
                        'id',
                        "refund_total"."id",
                        'refundId',
                        "refund_total"."refund_id",
                        'type',
                        "refund_total"."type",
                        'description',
                        "refund_total"."description",
                        'rate',
                        "refund_total"."rate",
                        'amount',
                        "refund_total"."amount",
                        'billerId',
                        "refund_total"."biller_id"
                    )
                )::jsonb AS "booking_totals",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'TAX' THEN "refund_total"."amount"
                        ELSE 0
                    END
                ) AS "net_taxes"
            FROM "refunds" "refund"
                LEFT JOIN "bookings" "booking" ON "refund"."booking_id" = "booking"."id"
                LEFT JOIN "refund_totals" "refund_total" ON "refund"."id" = "refund_total"."refund_id"
                LEFT JOIN "payouts" "payout" ON "refund"."payout_id" = "payout"."id"
                JOIN "users" "user" ON "booking"."user_id" = "user"."id"
            WHERE "refund"."deleted_at" IS NULL
                AND "refund"."status" = 'PROCESSED'
            GROUP BY "refund"."id",
                "booking"."invoice_date",
                "booking"."asset_name",
                "booking"."company_id",
                "booking"."booking_number",
                "booking"."billing_first_name",
                "booking"."billing_last_name",
                "user"."first_name",
                "user"."last_name",
                "payout"."id"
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
        'SELECT\n  "booking"."id" AS "id",\n  "booking"."created_at" AS "created_at",\n  "booking"."invoice_date" AS "available_on",\n  \'Booking\' AS "transaction_type",\n  "booking"."total" AS "total",\n  "booking"."net_pg_fee" AS "net_pg_fee",\n  "booking"."net_commission" AS "net_commission",\n  "booking"."asset_name" AS "description",\n  "booking"."company_id" AS "company_id",\n  "booking"."payout_id" AS "payout_id",\n  "payout"."payout_number" AS "payout_number",\n  "booking"."booking_number" AS "booking_number",\n  "booking"."billing_first_name" AS "billing_first_name",\n  "booking"."billing_last_name" AS "billing_last_name",\n  CONCAT("user"."first_name",\' \',"user"."last_name") AS "user_full_name",\n  ("payout"."id" is NOT Null AND "payout"."status" = \'PROCESSED\') as "is_settled",\n  json_agg(json_build_object(\n    \'id\', "booking_total"."id",\n    \'bookingId\', "booking_total"."booking_id",\n    \'type\', "booking_total"."type",\n    \'description\', "booking_total"."description",\n    \'rate\', "booking_total"."rate",\n    \'amount\', "booking_total"."amount",\n    \'billerId\', "booking_total"."biller_id"\n  ))::jsonb AS "booking_totals",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'TAX\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "net_taxes"\n  \n\nFROM\n  "bookings" "booking"\nLEFT JOIN\n  "payouts" "payout"\n  ON "booking"."payout_id" = "payout"."id"\nLEFT JOIN\n  "booking_totals" "booking_total"\n  ON "booking"."id" = "booking_total"."booking_id"\nJOIN \n  "users" "user"\n  ON "booking"."user_id" = "user"."id"\nWHERE \n  "booking"."deleted_at" IS NULL\n  AND "booking"."status" IN (\'COMPLETED\', \'CANCELLED\', \'REFUNDED\',\'CONFIRMED\',\'NO_SHOW\',\'STARTED\')\nGROUP BY\n  "booking"."id",\n  "booking"."invoice_date",\n  "booking"."asset_name",\n  "booking"."company_id",\n  "booking"."booking_number",\n  "booking"."billing_first_name",\n  "booking"."billing_last_name",\n  "user"."first_name",\n  "user"."last_name",\n  "payout"."id"\n\n\nUNION\n\nSELECT\n  "refund"."id" AS "id",\n  "refund"."created_at" AS "created_at",\n  "booking"."invoice_date" AS "available_on",\n  \'Refund\' AS "transaction_type",\n  "refund"."refund_amount" AS "total",\n  NULL AS "net_pg_fee",\n  NULL AS "net_commission",\n  "booking"."asset_name" AS "description",\n  "booking"."company_id" AS "company_id",\n  "refund"."payout_id" AS "payout_id",\n  "payout"."payout_number" AS "payout_number",\n  "booking"."booking_number" AS "booking_number",\n  "booking"."billing_first_name" AS "billing_first_name",\n  "booking"."billing_last_name" AS "billing_last_name",\n  CONCAT("user"."first_name",\' \',"user"."last_name") AS "user_full_name",\n  ("payout"."id" is NOT Null AND "payout"."status" = \'PROCESSED\') as "is_settled",\n  json_agg(json_build_object(\n    \'id\', "refund_total"."id",\n    \'refundId\', "refund_total"."refund_id",\n    \'type\', "refund_total"."type",\n    \'description\', "refund_total"."description",\n    \'rate\', "refund_total"."rate",\n    \'amount\', "refund_total"."amount",\n    \'billerId\', "refund_total"."biller_id"\n  ))::jsonb AS "booking_totals",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'TAX\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "net_taxes"\n\nFROM\n  "refunds" "refund"\nLEFT JOIN\n  "bookings" "booking"\n  ON "refund"."booking_id" = "booking"."id"\nLEFT JOIN\n  "refund_totals" "refund_total"\n  ON "refund"."id" = "refund_total"."refund_id"\nLEFT JOIN\n  "payouts" "payout"\n  ON "refund"."payout_id" = "payout"."id"\nJOIN \n  "users" "user"\n  ON "booking"."user_id" = "user"."id"\nWHERE \n  "refund"."deleted_at" IS NULL\n  AND "refund"."status" = \'PROCESSED\'\nGROUP BY\n  "refund"."id",\n  "booking"."invoice_date",\n  "booking"."asset_name",\n  "booking"."company_id",\n  "booking"."booking_number",\n  "booking"."billing_first_name",\n  "booking"."billing_last_name",\n  "user"."first_name",\n  "user"."last_name",\n  "payout"."id"',
      ],
    );
  }
}
