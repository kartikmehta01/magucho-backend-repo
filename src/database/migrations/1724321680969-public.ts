import { MigrationInterface, QueryRunner } from 'typeorm';

export class Public1724321680969 implements MigrationInterface {
  name = 'Public1724321680969';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE VIEW "report_view" AS
            SELECT "booking"."id" AS "id",
                "booking"."created_at" AS "created_at",
                "booking"."invoice_date" AS "invoice_date",
                'Booking' AS "transaction_type",
                "booking"."total" AS "total",
                "booking"."net_pg_fee" AS "net_pg_fee",
                "booking"."net_commission" AS "net_commission",
                "booking"."asset_name" AS "description",
                "booking"."asset_type" AS "asset_type",
                "booking"."company_id" AS "company_id",
                "booking"."payout_id" AS "payout_id",
                "payout"."payout_number" AS "payout_number",
                "booking"."booking_number" AS "item_number",
                "booking"."billing_first_name" AS "billing_first_name",
                "booking"."billing_last_name" AS "billing_last_name",
                "booking"."billing_city" AS "billing_city",
                "booking"."billing_state" AS "billing_state",
                "booking"."billing_country" AS "billing_country",
                "booking"."billing_postal_code" AS "billing_postal_code",
                "company"."name" AS "company_name",
                "company"."gst_number" AS "company_gst_number",
                "company"."pan_number" AS "company_pan_number",
                "company_address"."city" AS "company_city",
                "company_address"."state" AS "company_state",
                "company_address"."country" AS "company_country",
                "company_address"."postal_code" AS "company_postal_code",
                CONCAT("user"."first_name", ' ', "user"."last_name") AS "user_full_name",
                (
                    "payout"."id" is NOT Null
                    AND "payout"."status" = 'PROCESSED'
                ) as "is_settled",
                "tax_slab"."slab" AS "tax_code",
                CASE
                    WHEN "booking"."asset_type" = 'training' THEN json_agg(
                        DISTINCT jsonb_build_object(
                            'id',
                            "bk_training_option"."id",
                            'name',
                            "bk_training_option"."name",
                            'quantity',
                            "bk_training_option"."quantity",
                            'price',
                            "bk_training_option"."price"
                        )
                    )::jsonb
                    ELSE json_agg(
                        DISTINCT jsonb_build_object(
                            'id',
                            "bk_experience_option"."id",
                            'name',
                            "bk_experience_option"."name",
                            'quantity',
                            "bk_experience_option"."quantity",
                            'price',
                            "bk_experience_option"."price"
                        )
                    )::jsonb
                END AS "booking_options",
                CASE
                    WHEN "booking"."asset_type" = 'training' THEN "bk_training_schedule"."quantity"
                    ELSE "bk_experience_schedule"."quantity"
                END AS "quantity",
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
                        WHEN "booking_total"."type" = 'COMMISSION' THEN "booking_total"."rate"
                        ELSE 0
                    END
                ) AS "commission_rate",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'COMMISSION_TAX' THEN "booking_total"."amount"
                        ELSE 0
                    END
                ) AS "commission_tax",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'COMMISSION_TAX' THEN "booking_total"."rate"
                        ELSE 0
                    END
                ) AS "commission_tax_rate",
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
                        WHEN "booking_total"."type" = 'PG_FEE_TAX' THEN "booking_total"."rate"
                        ELSE 0
                    END
                ) AS "pg_fee_tax_rate",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'TCS' THEN "booking_total"."amount"
                        ELSE 0
                    END
                ) AS "tcs",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'TAX'
                        AND "booking_total"."description" = 'CGST' THEN "booking_total"."rate"
                        ELSE 0
                    END
                ) AS "cgst_rate",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'TAX'
                        AND "booking_total"."description" = 'SGST' THEN "booking_total"."rate"
                        ELSE 0
                    END
                ) AS "sgst_rate",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'TAX'
                        AND "booking_total"."description" = 'IGST' THEN "booking_total"."rate"
                        ELSE 0
                    END
                ) AS "igst_rate",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'TAX'
                        AND "booking_total"."description" = 'UTGST' THEN "booking_total"."rate"
                        ELSE 0
                    END
                ) AS "utgst_rate",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'TAX'
                        AND "booking_total"."description" = 'CGST' THEN "booking_total"."amount"
                        ELSE 0
                    END
                ) AS "cgst_amount",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'TAX'
                        AND "booking_total"."description" = 'SGST' THEN "booking_total"."amount"
                        ELSE 0
                    END
                ) AS "sgst_amount",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'TAX'
                        AND "booking_total"."description" = 'IGST' THEN "booking_total"."amount"
                        ELSE 0
                    END
                ) AS "igst_amount",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'TAX'
                        AND "booking_total"."description" = 'UTGST' THEN "booking_total"."amount"
                        ELSE 0
                    END
                ) AS "utgst_amount",
                SUM(
                    CASE
                        WHEN "booking_total"."type" = 'SUB_TOTAL' THEN "booking_total"."amount"
                        WHEN "booking_total"."type" = 'TAX'
                        AND "company"."gst_number" IS NOT NULL THEN "booking_total"."amount"
                        WHEN "booking_total"."type" = 'COMMISSION' THEN - "booking_total"."amount"
                        WHEN "booking_total"."type" = 'COMMISSION_TAX' THEN - "booking_total"."amount"
                        WHEN "booking_total"."type" = 'PG_FEE' THEN - "booking_total"."amount"
                        WHEN "booking_total"."type" = 'TCS' THEN - "booking_total"."amount"
                        ELSE 0
                    END
                ) AS "vendor_due"
            FROM "bookings" "booking"
                LEFT JOIN "payouts" "payout" ON "booking"."payout_id" = "payout"."id"
                LEFT JOIN "companies" "company" ON "booking"."company_id" = "company"."id"
                LEFT JOIN "company_addresses" "company_address" ON "company"."id" = "company_address"."company_id"
                AND "company_address"."is_verified" = true
                LEFT JOIN "booking_totals" "booking_total" ON "booking"."id" = "booking_total"."booking_id"
                LEFT JOIN "trainings" "training" ON "booking"."asset_id" = "training"."id"
                AND "booking"."asset_type" = 'training'
                LEFT JOIN "booking_training_schedule" "bk_training_schedule" ON "booking"."id" = "bk_training_schedule"."booking_id"
                AND "booking"."asset_type" = 'training'
                LEFT JOIN "booking_training_option" "bk_training_option" ON "booking"."id" = "bk_training_option"."booking_id"
                AND "booking"."asset_type" = 'training'
                LEFT JOIN "experiences" "experience" ON "booking"."asset_id" = "experience"."id"
                AND "booking"."asset_type" = 'experience'
                LEFT JOIN "booking_experience_schedule" "bk_experience_schedule" ON "booking"."id" = "bk_experience_schedule"."booking_id"
                AND "booking"."asset_type" = 'experience'
                LEFT JOIN "booking_experience_option" "bk_experience_option" ON "booking"."id" = "bk_experience_option"."booking_id"
                AND "booking"."asset_type" = 'experience'
                LEFT JOIN "tax_slabs" "tax_slab" ON "tax_slab"."id" = CASE
                    WHEN "booking"."asset_type" = 'training' THEN "training"."tax_slab_id"
                    ELSE "experience"."tax_slab_id"
                END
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
                "booking"."asset_type",
                "booking"."company_id",
                "booking"."booking_number",
                "booking"."billing_first_name",
                "booking"."billing_last_name",
                "booking"."billing_city",
                "booking"."billing_state",
                "booking"."billing_country",
                "booking"."billing_postal_code",
                "company"."name",
                "company"."gst_number",
                "company"."pan_number",
                "company_address"."city",
                "company_address"."state",
                "company_address"."country",
                "company_address"."postal_code",
                "bk_training_schedule"."quantity",
                "bk_experience_schedule"."quantity",
                "tax_slab"."slab",
                "user"."first_name",
                "user"."last_name",
                "payout"."id"
            UNION
            SELECT "refund"."id" AS "id",
                "refund"."created_at" AS "created_at",
                "booking"."invoice_date" AS "invoice_date",
                'Refund' AS "transaction_type",
                "refund"."refund_amount" AS "total",
                NULL AS "net_pg_fee",
                NULL AS "net_commission",
                "booking"."asset_name" AS "description",
                "booking"."asset_type" AS "asset_type",
                "booking"."company_id" AS "company_id",
                "refund"."payout_id" AS "payout_id",
                "payout"."payout_number" AS "payout_number",
                "refund"."refund_number" AS "item_number",
                "booking"."billing_first_name" AS "billing_first_name",
                "booking"."billing_last_name" AS "billing_last_name",
                "booking"."billing_city" AS "billing_city",
                "booking"."billing_state" AS "billing_state",
                "booking"."billing_country" AS "billing_country",
                "booking"."billing_postal_code" AS "billing_postal_code",
                "company"."name" AS "company_name",
                "company"."gst_number" AS "company_gst_number",
                "company"."pan_number" AS "company_pan_number",
                "company_address"."city" AS "company_city",
                "company_address"."state" AS "company_state",
                "company_address"."country" AS "company_country",
                "company_address"."postal_code" AS "company_postal_code",
                CONCAT("user"."first_name", ' ', "user"."last_name") AS "user_full_name",
                (
                    "payout"."id" is NOT Null
                    AND "payout"."status" = 'PROCESSED'
                ) as "is_settled",
                "tax_slab"."slab" AS "tax_code",
                CASE
                    WHEN "booking"."asset_type" = 'training' THEN json_agg(
                        DISTINCT jsonb_build_object(
                            'id',
                            "bk_training_option"."id",
                            'name',
                            "bk_training_option"."name",
                            'quantity',
                            "bk_training_option"."quantity",
                            'price',
                            "bk_training_option"."price"
                        )
                    )::jsonb
                    ELSE json_agg(
                        DISTINCT jsonb_build_object(
                            'id',
                            "bk_experience_option"."id",
                            'name',
                            "bk_experience_option"."name",
                            'quantity',
                            "bk_experience_option"."quantity",
                            'price',
                            "bk_experience_option"."price"
                        )
                    )::jsonb
                END AS "booking_options",
                CASE
                    WHEN "booking"."asset_type" = 'training' THEN "bk_training_schedule"."quantity"
                    ELSE "bk_experience_schedule"."quantity"
                END AS "quantity",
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
                        WHEN "refund_total"."type" = 'COMMISSION' THEN "refund_total"."rate"
                        ELSE 0
                    END
                ) AS "commission_rate",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'COMMISSION_TAX' THEN "refund_total"."amount"
                        ELSE 0
                    END
                ) AS "commission_tax",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'COMMISSION_TAX' THEN "refund_total"."rate"
                        ELSE 0
                    END
                ) AS "commission_tax_rate",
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
                        WHEN "refund_total"."type" = 'PG_FEE_TAX' THEN "refund_total"."rate"
                        ELSE 0
                    END
                ) AS "pg_fee_tax_rate",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'TCS' THEN "refund_total"."amount"
                        ELSE 0
                    END
                ) AS "tcs",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'TAX'
                        AND "refund_total"."description" = 'CGST' THEN "refund_total"."rate"
                        ELSE 0
                    END
                ) AS "cgst_rate",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'TAX'
                        AND "refund_total"."description" = 'SGST' THEN "refund_total"."rate"
                        ELSE 0
                    END
                ) AS "sgst_rate",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'TAX'
                        AND "refund_total"."description" = 'IGST' THEN "refund_total"."rate"
                        ELSE 0
                    END
                ) AS "igst_rate",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'TAX'
                        AND "refund_total"."description" = 'UTGST' THEN "refund_total"."rate"
                        ELSE 0
                    END
                ) AS "utgst_rate",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'TAX'
                        AND "refund_total"."description" = 'CGST' THEN "refund_total"."amount"
                        ELSE 0
                    END
                ) AS "cgst_amount",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'TAX'
                        AND "refund_total"."description" = 'SGST' THEN "refund_total"."amount"
                        ELSE 0
                    END
                ) AS "sgst_amount",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'TAX'
                        AND "refund_total"."description" = 'IGST' THEN "refund_total"."amount"
                        ELSE 0
                    END
                ) AS "igst_amount",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'TAX'
                        AND "refund_total"."description" = 'UTGST' THEN "refund_total"."amount"
                        ELSE 0
                    END
                ) AS "utgst_amount",
                SUM(
                    CASE
                        WHEN "refund_total"."type" = 'SUB_TOTAL' THEN "refund_total"."amount"
                        WHEN "refund_total"."type" = 'TAX'
                        AND "company"."gst_number" IS NOT NULL THEN "refund_total"."amount"
                        WHEN "refund_total"."type" = 'COMMISSION' THEN - "refund_total"."amount"
                        WHEN "refund_total"."type" = 'COMMISSION_TAX' THEN - "refund_total"."amount"
                        WHEN "refund_total"."type" = 'PG_FEE' THEN - "refund_total"."amount"
                        WHEN "refund_total"."type" = 'TCS' THEN - "refund_total"."amount"
                        ELSE 0
                    END
                ) AS "vendor_due"
            FROM "refunds" "refund"
                LEFT JOIN "bookings" "booking" ON "refund"."booking_id" = "booking"."id"
                LEFT JOIN "refund_totals" "refund_total" ON "refund"."id" = "refund_total"."refund_id"
                LEFT JOIN "payouts" "payout" ON "refund"."payout_id" = "payout"."id"
                LEFT JOIN "companies" "company" ON "booking"."company_id" = "company"."id"
                LEFT JOIN "company_addresses" "company_address" ON "company"."id" = "company_address"."company_id"
                AND "company_address"."is_verified" = true
                LEFT JOIN "trainings" "training" ON "booking"."asset_id" = "training"."id"
                AND "booking"."asset_type" = 'training'
                LEFT JOIN "booking_training_schedule" "bk_training_schedule" ON "booking"."id" = "bk_training_schedule"."booking_id"
                AND "booking"."asset_type" = 'training'
                LEFT JOIN "booking_training_option" "bk_training_option" ON "booking"."id" = "bk_training_option"."booking_id"
                AND "booking"."asset_type" = 'training'
                LEFT JOIN "experiences" "experience" ON "booking"."asset_id" = "experience"."id"
                AND "booking"."asset_type" = 'experience'
                LEFT JOIN "booking_experience_schedule" "bk_experience_schedule" ON "booking"."id" = "bk_experience_schedule"."booking_id"
                AND "booking"."asset_type" = 'experience'
                LEFT JOIN "booking_experience_option" "bk_experience_option" ON "booking"."id" = "bk_experience_option"."booking_id"
                AND "booking"."asset_type" = 'experience'
                LEFT JOIN "tax_slabs" "tax_slab" ON "tax_slab"."id" = CASE
                    WHEN "booking"."asset_type" = 'training' THEN "training"."tax_slab_id"
                    ELSE "experience"."tax_slab_id"
                END
                JOIN "users" "user" ON "booking"."user_id" = "user"."id"
            WHERE "refund"."deleted_at" IS NULL
                AND "refund"."status" = 'PROCESSED'
            GROUP BY "refund"."id",
                "booking"."invoice_date",
                "booking"."asset_name",
                "booking"."asset_type",
                "booking"."company_id",
                "booking"."booking_number",
                "booking"."billing_first_name",
                "booking"."billing_last_name",
                "booking"."billing_city",
                "booking"."billing_state",
                "booking"."billing_country",
                "booking"."billing_postal_code",
                "company"."name",
                "company"."gst_number",
                "company"."pan_number",
                "company_address"."city",
                "company_address"."state",
                "company_address"."country",
                "company_address"."postal_code",
                "bk_training_schedule"."quantity",
                "bk_experience_schedule"."quantity",
                "tax_slab"."slab",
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
        'report_view',
        'SELECT\n  "booking"."id" AS "id",\n  "booking"."created_at" AS "created_at",\n  "booking"."invoice_date" AS "invoice_date",\n  \'Booking\' AS "transaction_type",\n  "booking"."total" AS "total",\n  "booking"."net_pg_fee" AS "net_pg_fee",\n  "booking"."net_commission" AS "net_commission",\n  "booking"."asset_name" AS "description",\n  "booking"."asset_type" AS "asset_type",\n  "booking"."company_id" AS "company_id",\n  "booking"."payout_id" AS "payout_id",\n  "payout"."payout_number" AS "payout_number",\n  "booking"."booking_number" AS "item_number",\n  "booking"."billing_first_name" AS "billing_first_name",\n  "booking"."billing_last_name" AS "billing_last_name",\n  "booking"."billing_city" AS "billing_city",\n  "booking"."billing_state" AS "billing_state",\n  "booking"."billing_country" AS "billing_country",\n  "booking"."billing_postal_code" AS "billing_postal_code",\n  "company"."name" AS "company_name",\n  "company"."gst_number" AS "company_gst_number",\n  "company"."pan_number" AS "company_pan_number",\n  "company_address"."city" AS "company_city",\n  "company_address"."state" AS "company_state",\n  "company_address"."country" AS "company_country",\n  "company_address"."postal_code" AS "company_postal_code",\n  CONCAT("user"."first_name",\' \',"user"."last_name") AS "user_full_name",\n  ("payout"."id" is NOT Null AND "payout"."status" = \'PROCESSED\') as "is_settled",\n  "tax_slab"."slab" AS "tax_code",\n  CASE\n    WHEN "booking"."asset_type" = \'training\' THEN \n      json_agg(DISTINCT jsonb_build_object(\n        \'id\', "bk_training_option"."id",\n        \'name\', "bk_training_option"."name",\n        \'quantity\', "bk_training_option"."quantity",\n        \'price\', "bk_training_option"."price"\n      ))::jsonb\n    ELSE\n      json_agg(DISTINCT jsonb_build_object(\n        \'id\', "bk_experience_option"."id",\n        \'name\', "bk_experience_option"."name",\n        \'quantity\', "bk_experience_option"."quantity",\n        \'price\', "bk_experience_option"."price"\n      ))::jsonb\n  END AS "booking_options",\n  CASE\n    WHEN "booking"."asset_type" = \'training\' THEN "bk_training_schedule"."quantity"\n    ELSE "bk_experience_schedule"."quantity"\n  END AS "quantity",\n  json_agg(json_build_object(\n    \'id\', "booking_total"."id",\n    \'bookingId\', "booking_total"."booking_id",\n    \'type\', "booking_total"."type",\n    \'description\', "booking_total"."description",\n    \'rate\', "booking_total"."rate",\n    \'amount\', "booking_total"."amount",\n    \'billerId\', "booking_total"."biller_id"\n  ))::jsonb AS "booking_totals",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'TAX\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "net_taxes",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'SUB_TOTAL\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "sub_total",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'COMMISSION\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "commission",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'COMMISSION\' THEN "booking_total"."rate"\n      ELSE 0\n    END\n  ) AS "commission_rate",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'COMMISSION_TAX\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "commission_tax",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'COMMISSION_TAX\' THEN "booking_total"."rate"\n      ELSE 0\n    END\n  ) AS "commission_tax_rate",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'PG_FEE\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "pg_fee",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'PG_FEE_TAX\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "pg_fee_tax",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'PG_FEE_TAX\' THEN "booking_total"."rate"\n      ELSE 0\n    END\n  ) AS "pg_fee_tax_rate",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'TCS\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "tcs",\n  \n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'TAX\' AND "booking_total"."description" = \'CGST\' THEN "booking_total"."rate"\n      ELSE 0\n    END\n  ) AS "cgst_rate",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'TAX\' AND "booking_total"."description" = \'SGST\' THEN "booking_total"."rate"\n      ELSE 0\n    END\n  ) AS "sgst_rate",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'TAX\' AND "booking_total"."description" = \'IGST\' THEN "booking_total"."rate"\n      ELSE 0\n    END\n  ) AS "igst_rate",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'TAX\' AND "booking_total"."description" = \'UTGST\' THEN "booking_total"."rate"\n      ELSE 0\n    END\n  ) AS "utgst_rate",\n  \n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'TAX\' AND "booking_total"."description" = \'CGST\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "cgst_amount",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'TAX\' AND "booking_total"."description" = \'SGST\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "sgst_amount",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'TAX\' AND "booking_total"."description" = \'IGST\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "igst_amount",\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'TAX\' AND "booking_total"."description" = \'UTGST\' THEN "booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "utgst_amount",\n\n  SUM(\n    CASE\n      WHEN "booking_total"."type" = \'SUB_TOTAL\' THEN "booking_total"."amount"\n      WHEN "booking_total"."type" = \'TAX\' AND "company"."gst_number" IS NOT NULL THEN "booking_total"."amount"\n      WHEN "booking_total"."type" = \'COMMISSION\' THEN -"booking_total"."amount"\n      WHEN "booking_total"."type" = \'COMMISSION_TAX\' THEN -"booking_total"."amount"\n      WHEN "booking_total"."type" = \'PG_FEE\' THEN -"booking_total"."amount"\n      WHEN "booking_total"."type" = \'TCS\' THEN -"booking_total"."amount"\n      ELSE 0\n    END\n  ) AS "vendor_due"\n  \n\nFROM\n  "bookings" "booking"\nLEFT JOIN\n  "payouts" "payout"\n  ON "booking"."payout_id" = "payout"."id"\nLEFT JOIN\n  "companies" "company"\n  ON "booking"."company_id" = "company"."id"\nLEFT JOIN\n  "company_addresses" "company_address"\n  ON "company"."id" = "company_address"."company_id" AND "company_address"."is_verified" = true\nLEFT JOIN\n  "booking_totals" "booking_total"\n  ON "booking"."id" = "booking_total"."booking_id"\nLEFT JOIN\n  "trainings" "training"\n  ON "booking"."asset_id" = "training"."id" AND "booking"."asset_type" = \'training\'\nLEFT JOIN\n  "booking_training_schedule" "bk_training_schedule"\n  ON "booking"."id" = "bk_training_schedule"."booking_id" AND "booking"."asset_type" = \'training\'\nLEFT JOIN\n  "booking_training_option" "bk_training_option"\n  ON "booking"."id" = "bk_training_option"."booking_id" AND "booking"."asset_type" = \'training\'\nLEFT JOIN\n  "experiences" "experience"\n  ON "booking"."asset_id" = "experience"."id" AND "booking"."asset_type" = \'experience\'\nLEFT JOIN\n  "booking_experience_schedule" "bk_experience_schedule"\n  ON "booking"."id" = "bk_experience_schedule"."booking_id" AND "booking"."asset_type" = \'experience\'\nLEFT JOIN\n  "booking_experience_option" "bk_experience_option"\n  ON "booking"."id" = "bk_experience_option"."booking_id" AND "booking"."asset_type" = \'experience\'\nLEFT JOIN\n  "tax_slabs" "tax_slab"\n  ON "tax_slab"."id" =\n    CASE\n      WHEN "booking"."asset_type" = \'training\' THEN "training"."tax_slab_id"\n      ELSE "experience"."tax_slab_id"\n    END\nJOIN \n  "users" "user"\n  ON "booking"."user_id" = "user"."id"\nWHERE \n  "booking"."deleted_at" IS NULL\n  AND "booking"."status" IN (\'COMPLETED\', \'CANCELLED\', \'REFUNDED\',\'CONFIRMED\',\'NO_SHOW\',\'STARTED\')\nGROUP BY\n  "booking"."id",\n  "booking"."invoice_date",\n  "booking"."asset_name",\n  "booking"."asset_type",\n  "booking"."company_id",\n  "booking"."booking_number",\n  "booking"."billing_first_name",\n  "booking"."billing_last_name",\n  "booking"."billing_city",\n  "booking"."billing_state",\n  "booking"."billing_country",\n  "booking"."billing_postal_code",\n  "company"."name",\n  "company"."gst_number",\n  "company"."pan_number",\n  "company_address"."city",\n  "company_address"."state",\n  "company_address"."country",\n  "company_address"."postal_code",\n  "bk_training_schedule"."quantity",\n  "bk_experience_schedule"."quantity",\n  "tax_slab"."slab",\n  "user"."first_name",\n  "user"."last_name",\n  "payout"."id"\n\n\nUNION\n\nSELECT\n  "refund"."id" AS "id",\n  "refund"."created_at" AS "created_at",\n  "booking"."invoice_date" AS "invoice_date",\n  \'Refund\' AS "transaction_type",\n  "refund"."refund_amount" AS "total",\n  NULL AS "net_pg_fee",\n  NULL AS "net_commission",\n  "booking"."asset_name" AS "description",\n  "booking"."asset_type" AS "asset_type",\n  "booking"."company_id" AS "company_id",\n  "refund"."payout_id" AS "payout_id",\n  "payout"."payout_number" AS "payout_number",\n  "refund"."refund_number" AS "item_number",\n  "booking"."billing_first_name" AS "billing_first_name",\n  "booking"."billing_last_name" AS "billing_last_name",\n  "booking"."billing_city" AS "billing_city",\n  "booking"."billing_state" AS "billing_state",\n  "booking"."billing_country" AS "billing_country",\n  "booking"."billing_postal_code" AS "billing_postal_code",\n  "company"."name" AS "company_name",\n  "company"."gst_number" AS "company_gst_number",\n  "company"."pan_number" AS "company_pan_number",\n  "company_address"."city" AS "company_city",\n  "company_address"."state" AS "company_state",\n  "company_address"."country" AS "company_country",\n  "company_address"."postal_code" AS "company_postal_code",\n  CONCAT("user"."first_name",\' \',"user"."last_name") AS "user_full_name",\n  ("payout"."id" is NOT Null AND "payout"."status" = \'PROCESSED\') as "is_settled",\n  "tax_slab"."slab" AS "tax_code",\n  CASE\n    WHEN "booking"."asset_type" = \'training\' THEN\n      json_agg(DISTINCT jsonb_build_object(\n        \'id\', "bk_training_option"."id",\n        \'name\', "bk_training_option"."name",\n        \'quantity\', "bk_training_option"."quantity",\n        \'price\', "bk_training_option"."price"\n      ))::jsonb\n    ELSE\n      json_agg(DISTINCT jsonb_build_object(\n        \'id\', "bk_experience_option"."id",\n        \'name\', "bk_experience_option"."name",\n        \'quantity\', "bk_experience_option"."quantity",\n        \'price\', "bk_experience_option"."price"\n      ))::jsonb\n  END AS "booking_options",\n  CASE\n    WHEN "booking"."asset_type" = \'training\' THEN "bk_training_schedule"."quantity"\n    ELSE "bk_experience_schedule"."quantity"\n  END AS "quantity",\n  json_agg(json_build_object(\n    \'id\', "refund_total"."id",\n    \'refundId\', "refund_total"."refund_id",\n    \'type\', "refund_total"."type",\n    \'description\', "refund_total"."description",\n    \'rate\', "refund_total"."rate",\n    \'amount\', "refund_total"."amount",\n    \'billerId\', "refund_total"."biller_id"\n  ))::jsonb AS "booking_totals",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'TAX\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "net_taxes",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'SUB_TOTAL\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "sub_total",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'COMMISSION\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "commission",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'COMMISSION\' THEN "refund_total"."rate"\n      ELSE 0\n    END\n  ) AS "commission_rate",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'COMMISSION_TAX\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "commission_tax",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'COMMISSION_TAX\' THEN "refund_total"."rate"\n      ELSE 0\n    END\n  ) AS "commission_tax_rate",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'PG_FEE\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "pg_fee",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'PG_FEE_TAX\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "pg_fee_tax",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'PG_FEE_TAX\' THEN "refund_total"."rate"\n      ELSE 0\n    END\n  ) AS "pg_fee_tax_rate",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'TCS\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "tcs",\n  \n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'TAX\' AND "refund_total"."description" = \'CGST\' THEN "refund_total"."rate"\n      ELSE 0\n    END\n  ) AS "cgst_rate",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'TAX\' AND "refund_total"."description" = \'SGST\' THEN "refund_total"."rate"\n      ELSE 0\n    END\n  ) AS "sgst_rate",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'TAX\' AND "refund_total"."description" = \'IGST\' THEN "refund_total"."rate"\n      ELSE 0\n    END\n  ) AS "igst_rate",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'TAX\' AND "refund_total"."description" = \'UTGST\' THEN "refund_total"."rate"\n      ELSE 0\n    END\n  ) AS "utgst_rate",\n  \n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'TAX\' AND "refund_total"."description" = \'CGST\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "cgst_amount",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'TAX\' AND "refund_total"."description" = \'SGST\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "sgst_amount",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'TAX\' AND "refund_total"."description" = \'IGST\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "igst_amount",\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'TAX\' AND "refund_total"."description" = \'UTGST\' THEN "refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "utgst_amount",\n\n  SUM(\n    CASE\n      WHEN "refund_total"."type" = \'SUB_TOTAL\' THEN "refund_total"."amount"\n      WHEN "refund_total"."type" = \'TAX\' AND "company"."gst_number" IS NOT NULL THEN "refund_total"."amount"\n      WHEN "refund_total"."type" = \'COMMISSION\' THEN -"refund_total"."amount"\n      WHEN "refund_total"."type" = \'COMMISSION_TAX\' THEN -"refund_total"."amount"\n      WHEN "refund_total"."type" = \'PG_FEE\' THEN -"refund_total"."amount"\n      WHEN "refund_total"."type" = \'TCS\' THEN -"refund_total"."amount"\n      ELSE 0\n    END\n  ) AS "vendor_due"\n\n\nFROM\n  "refunds" "refund"\nLEFT JOIN\n  "bookings" "booking"\n  ON "refund"."booking_id" = "booking"."id"\nLEFT JOIN\n  "refund_totals" "refund_total"\n  ON "refund"."id" = "refund_total"."refund_id"\nLEFT JOIN\n  "payouts" "payout"\n  ON "refund"."payout_id" = "payout"."id"\nLEFT JOIN\n  "companies" "company"\n  ON "booking"."company_id" = "company"."id"\nLEFT JOIN\n  "company_addresses" "company_address"\n  ON "company"."id" = "company_address"."company_id" AND "company_address"."is_verified" = true\nLEFT JOIN\n  "trainings" "training"\n  ON "booking"."asset_id" = "training"."id" AND "booking"."asset_type" = \'training\'\nLEFT JOIN\n  "booking_training_schedule" "bk_training_schedule"\n  ON "booking"."id" = "bk_training_schedule"."booking_id" AND "booking"."asset_type" = \'training\'\nLEFT JOIN\n  "booking_training_option" "bk_training_option"\n  ON "booking"."id" = "bk_training_option"."booking_id" AND "booking"."asset_type" = \'training\'\nLEFT JOIN\n  "experiences" "experience"\n  ON "booking"."asset_id" = "experience"."id" AND "booking"."asset_type" = \'experience\'\nLEFT JOIN\n  "booking_experience_schedule" "bk_experience_schedule"\n  ON "booking"."id" = "bk_experience_schedule"."booking_id" AND "booking"."asset_type" = \'experience\'\nLEFT JOIN\n  "booking_experience_option" "bk_experience_option"\n  ON "booking"."id" = "bk_experience_option"."booking_id" AND "booking"."asset_type" = \'experience\'\nLEFT JOIN\n  "tax_slabs" "tax_slab"\n  ON "tax_slab"."id" =\n    CASE\n      WHEN "booking"."asset_type" = \'training\' THEN "training"."tax_slab_id"\n      ELSE "experience"."tax_slab_id"\n    END\nJOIN \n  "users" "user"\n  ON "booking"."user_id" = "user"."id"\nWHERE \n  "refund"."deleted_at" IS NULL\n  AND "refund"."status" = \'PROCESSED\'\nGROUP BY\n  "refund"."id",\n  "booking"."invoice_date",\n  "booking"."asset_name",\n  "booking"."asset_type",\n  "booking"."company_id",\n  "booking"."booking_number",\n  "booking"."billing_first_name",\n  "booking"."billing_last_name",\n  "booking"."billing_city",\n  "booking"."billing_state",\n  "booking"."billing_country",\n  "booking"."billing_postal_code",\n  "company"."name",\n  "company"."gst_number",\n  "company"."pan_number",\n  "company_address"."city",\n  "company_address"."state",\n  "company_address"."country",\n  "company_address"."postal_code",\n  "bk_training_schedule"."quantity",\n  "bk_experience_schedule"."quantity",\n  "tax_slab"."slab",\n  "user"."first_name",\n  "user"."last_name",\n  "payout"."id"',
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
      ['VIEW', 'report_view', 'public'],
    );
    await queryRunner.query(`
            DROP VIEW "report_view"
        `);
  }
}
