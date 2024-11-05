import { MigrationInterface, QueryRunner } from "typeorm";

export class Public1715095024920 implements MigrationInterface {
    name = 'Public1715095024920'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DELETE FROM "typeorm_metadata"
            WHERE "type" = $1
                AND "name" = $2
                AND "schema" = $3
        `, ["VIEW","transaction_view","public"]);
        await queryRunner.query(`
            DROP VIEW "transaction_view"
        `);
        await queryRunner.query(`
            CREATE TABLE "invoice_items" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "invoice_id" uuid NOT NULL,
                "item_id" uuid NOT NULL,
                "item_type" character varying(50),
                "item_date" TIMESTAMP WITH TIME ZONE NOT NULL,
                "totals" jsonb NOT NULL DEFAULT '[]',
                "total_amount" numeric(15, 4) NOT NULL DEFAULT '0',
                "remarks" character varying(50),
                CONSTRAINT "PK_53b99f9e0e2945e69de1a12b75a" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "invoices" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "invoice_number" character varying NOT NULL,
                "reference_id" uuid NOT NULL,
                "invoice_type" character varying(50),
                "invoice_date" TIMESTAMP WITH TIME ZONE NOT NULL,
                "base_path" character varying(200),
                "file_name" character varying(50),
                "company_id" uuid NOT NULL,
                "company_name" character varying(200) NOT NULL,
                "company_gst_number" character varying(50) NOT NULL,
                "company_pan_number" character varying(20) NOT NULL,
                "company_address" character varying(400) NOT NULL,
                "billing_full_name" character varying(100) NOT NULL,
                "billing_address" character varying(400) NOT NULL,
                "billing_gst_number" character varying(50),
                "delivery_state" character varying(50),
                "total_amount" numeric(15, 4) NOT NULL DEFAULT '0',
                CONSTRAINT "UQ_d8f8d3788694e1b3f96c42c36fb" UNIQUE ("invoice_number"),
                CONSTRAINT "PK_668cef7c22a427fd822cc1be3ce" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            ALTER TABLE "order_history" DROP COLUMN "payment_method"
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD "invoice_id" uuid
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "UQ_cb3960d9aecf1d4f6384fc74a65" UNIQUE ("invoice_id")
        `);
        await queryRunner.query(`
            ALTER TABLE "orders"
            ADD "payment_method" character varying(50)
        `);
        await queryRunner.query(`
            ALTER TABLE "payouts"
            ADD "invoice_id" uuid NOT NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "payouts"
            ADD CONSTRAINT "UQ_821efd86337a4e1a4208fd4f081" UNIQUE ("invoice_id")
        `);
        await queryRunner.query(`
            ALTER TABLE "payouts"
            ADD "tds" numeric(15, 2) NOT NULL DEFAULT '0'
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_cb3960d9aecf1d4f6384fc74a65" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "invoice_items"
            ADD CONSTRAINT "FK_1de7b20935ce1f8ad631cac31e8" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "invoice_items"
            ADD CONSTRAINT "FK_c58265ab5d7cb993703e1c113d4" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "invoice_items"
            ADD CONSTRAINT "FK_dc991d555664682cfe892eea2c1" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "invoices"
            ADD CONSTRAINT "FK_7e369959f4952d563122ef12f11" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "invoices"
            ADD CONSTRAINT "FK_96a92b9110da222f17b4571328c" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "invoices"
            ADD CONSTRAINT "FK_42385e42f092f26bd38df549717" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "payouts"
            ADD CONSTRAINT "FK_821efd86337a4e1a4208fd4f081" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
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
                )::jsonb AS "booking_totals"
            FROM "bookings" "booking"
                LEFT JOIN "payouts" "payout" ON "booking"."payout_id" = "payout"."id"
                LEFT JOIN "booking_totals" "booking_total" ON "booking"."id" = "booking_total"."booking_id"
                JOIN "users" "user" ON "booking"."user_id" = "user"."id"
            WHERE "booking"."deleted_at" IS NULL
                AND "booking"."status" IN ('COMPLETED', 'CANCELLED', 'REFUNDED')
            GROUP BY "booking"."id",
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
                "booking"."booking_number" AS "booking_number",
                "booking"."billing_first_name" AS "billing_first_name",
                "booking"."billing_last_name" AS "billing_last_name",
                CONCAT("user"."first_name", ' ', "user"."last_name") AS "user_full_name",
                (
                    "payout"."id" is NOT Null
                    AND "payout"."status" = 'PROCESSED'
                ) as "is_settled",
                NULL AS "booking_totals"
            FROM "refunds" "refund"
                LEFT JOIN "bookings" "booking" ON "refund"."booking_id" = "booking"."id"
                LEFT JOIN "payouts" "payout" ON "refund"."payout_id" = "payout"."id"
                JOIN "users" "user" ON "booking"."user_id" = "user"."id"
            WHERE "refund"."deleted_at" IS NULL
                AND "refund"."status" = 'PROCESSED'
        `);
        await queryRunner.query(`
            INSERT INTO "typeorm_metadata"(
                    "database",
                    "schema",
                    "table",
                    "type",
                    "name",
                    "value"
                )
            VALUES (DEFAULT, $1, DEFAULT, $2, $3, $4)
        `, ["public","VIEW","transaction_view","SELECT\n  \"booking\".\"id\" AS \"id\",\n  \"booking\".\"created_at\" AS \"created_at\",\n  \"booking\".\"invoice_date\" AS \"available_on\",\n  'Booking' AS \"transaction_type\",\n  \"booking\".\"total\" AS \"total\",\n  \"booking\".\"net_pg_fee\" AS \"net_pg_fee\",\n  \"booking\".\"net_commission\" AS \"net_commission\",\n  \"booking\".\"asset_name\" AS \"description\",\n  \"booking\".\"company_id\" AS \"company_id\",\n  \"booking\".\"payout_id\" AS \"payout_id\",\n  \"booking\".\"booking_number\" AS \"booking_number\",\n  \"booking\".\"billing_first_name\" AS \"billing_first_name\",\n  \"booking\".\"billing_last_name\" AS \"billing_last_name\",\n  CONCAT(\"user\".\"first_name\",' ',\"user\".\"last_name\") AS \"user_full_name\",\n  (\"payout\".\"id\" is NOT Null AND \"payout\".\"status\" = 'PROCESSED') as \"is_settled\",\n  json_agg(json_build_object(\n    'id', \"booking_total\".\"id\",\n    'bookingId', \"booking_total\".\"booking_id\",\n    'type', \"booking_total\".\"type\",\n    'description', \"booking_total\".\"description\",\n    'rate', \"booking_total\".\"rate\",\n    'amount', \"booking_total\".\"amount\",\n    'billerId', \"booking_total\".\"biller_id\"\n  ))::jsonb AS \"booking_totals\"\n\nFROM\n  \"bookings\" \"booking\"\nLEFT JOIN\n  \"payouts\" \"payout\"\n  ON \"booking\".\"payout_id\" = \"payout\".\"id\"\nLEFT JOIN\n  \"booking_totals\" \"booking_total\"\n  ON \"booking\".\"id\" = \"booking_total\".\"booking_id\"\nJOIN \n  \"users\" \"user\"\n  ON \"booking\".\"user_id\" = \"user\".\"id\"\nWHERE \n  \"booking\".\"deleted_at\" IS NULL\n  AND \"booking\".\"status\" IN ('COMPLETED', 'CANCELLED', 'REFUNDED')\nGROUP BY\n  \"booking\".\"id\",\n  \"user\".\"first_name\",\n  \"user\".\"last_name\",\n  \"payout\".\"id\"\n\n\nUNION\n\nSELECT\n  \"refund\".\"id\" AS \"id\",\n  \"refund\".\"created_at\" AS \"created_at\",\n  \"booking\".\"invoice_date\" AS \"available_on\",\n  'Refund' AS \"transaction_type\",\n  \"refund\".\"refund_amount\" AS \"total\",\n  NULL AS \"net_pg_fee\",\n  NULL AS \"net_commission\",\n  \"booking\".\"asset_name\" AS \"description\",\n  \"booking\".\"company_id\" AS \"company_id\",\n  \"refund\".\"payout_id\" AS \"payout_id\",\n  \"booking\".\"booking_number\" AS \"booking_number\",\n  \"booking\".\"billing_first_name\" AS \"billing_first_name\",\n  \"booking\".\"billing_last_name\" AS \"billing_last_name\",\n  CONCAT(\"user\".\"first_name\",' ',\"user\".\"last_name\") AS \"user_full_name\",\n  (\"payout\".\"id\" is NOT Null AND \"payout\".\"status\" = 'PROCESSED') as \"is_settled\",\n  NULL AS \"booking_totals\"\nFROM\n  \"refunds\" \"refund\"\nLEFT JOIN\n  \"bookings\" \"booking\"\n  ON \"refund\".\"booking_id\" = \"booking\".\"id\"\nLEFT JOIN\n  \"payouts\" \"payout\"\n  ON \"refund\".\"payout_id\" = \"payout\".\"id\"\nJOIN \n  \"users\" \"user\"\n  ON \"booking\".\"user_id\" = \"user\".\"id\"\nWHERE \n  \"refund\".\"deleted_at\" IS NULL\n  AND \"refund\".\"status\" = 'PROCESSED'"]);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DELETE FROM "typeorm_metadata"
            WHERE "type" = $1
                AND "name" = $2
                AND "schema" = $3
        `, ["VIEW","transaction_view","public"]);
        await queryRunner.query(`
            DROP VIEW "transaction_view"
        `);
        await queryRunner.query(`
            ALTER TABLE "payouts" DROP CONSTRAINT "FK_821efd86337a4e1a4208fd4f081"
        `);
        await queryRunner.query(`
            ALTER TABLE "invoices" DROP CONSTRAINT "FK_42385e42f092f26bd38df549717"
        `);
        await queryRunner.query(`
            ALTER TABLE "invoices" DROP CONSTRAINT "FK_96a92b9110da222f17b4571328c"
        `);
        await queryRunner.query(`
            ALTER TABLE "invoices" DROP CONSTRAINT "FK_7e369959f4952d563122ef12f11"
        `);
        await queryRunner.query(`
            ALTER TABLE "invoice_items" DROP CONSTRAINT "FK_dc991d555664682cfe892eea2c1"
        `);
        await queryRunner.query(`
            ALTER TABLE "invoice_items" DROP CONSTRAINT "FK_c58265ab5d7cb993703e1c113d4"
        `);
        await queryRunner.query(`
            ALTER TABLE "invoice_items" DROP CONSTRAINT "FK_1de7b20935ce1f8ad631cac31e8"
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_cb3960d9aecf1d4f6384fc74a65"
        `);
        await queryRunner.query(`
            ALTER TABLE "payouts" DROP COLUMN "tds"
        `);
        await queryRunner.query(`
            ALTER TABLE "payouts" DROP CONSTRAINT "UQ_821efd86337a4e1a4208fd4f081"
        `);
        await queryRunner.query(`
            ALTER TABLE "payouts" DROP COLUMN "invoice_id"
        `);
        await queryRunner.query(`
            ALTER TABLE "orders" DROP COLUMN "payment_method"
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "UQ_cb3960d9aecf1d4f6384fc74a65"
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings" DROP COLUMN "invoice_id"
        `);
        await queryRunner.query(`
            ALTER TABLE "order_history"
            ADD "payment_method" character varying(50) NOT NULL
        `);
        await queryRunner.query(`
            DROP TABLE "invoices"
        `);
        await queryRunner.query(`
            DROP TABLE "invoice_items"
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
        await queryRunner.query(`
            INSERT INTO "typeorm_metadata"(
                    "database",
                    "schema",
                    "table",
                    "type",
                    "name",
                    "value"
                )
            VALUES (DEFAULT, $1, DEFAULT, $2, $3, $4)
        `, ["public","VIEW","transaction_view","SELECT\n  \"booking\".\"id\" AS \"id\",\n  \"booking\".\"created_at\" AS \"created_at\",\n  \"booking\".\"invoice_date\" AS \"available_on\",\n  'Booking' AS \"transaction_type\",\n  \"booking\".\"total\" AS \"total\",\n  \"booking\".\"net_pg_fee\" AS \"net_pg_fee\",\n  \"booking\".\"net_commission\" AS \"net_commission\",\n  \"booking\".\"asset_name\" AS \"description\",\n  \"booking\".\"company_id\" AS \"company_id\",\n  \"booking\".\"payout_id\" AS \"payout_id\",\n  \"booking\".\"booking_number\" AS \"booking_number\",\n  \"booking\".\"billing_first_name\" AS \"billing_first_name\",\n  \"booking\".\"billing_last_name\" AS \"billing_last_name\",\n  CONCAT(\"user\".\"first_name\",' ',\"user\".\"last_name\") AS \"user_full_name\",\n  (\"payout\".\"id\" is NOT Null AND \"payout\".\"status\" = 'PROCESSED') as \"is_settled\"\nFROM\n  \"bookings\" \"booking\"\nLEFT JOIN\n  \"payouts\" \"payout\"\n  ON \"booking\".\"payout_id\" = \"payout\".\"id\"\nJOIN \n  \"users\" \"user\"\n  ON \"booking\".\"user_id\" = \"user\".\"id\"\nWHERE \n  \"booking\".\"deleted_at\" IS NULL\n  AND \"booking\".\"status\" IN ('COMPLETED', 'CANCELLED', 'REFUNDED')\n\n\nUNION\n\nSELECT\n  \"refund\".\"id\" AS \"id\",\n  \"refund\".\"created_at\" AS \"created_at\",\n  \"booking\".\"invoice_date\" AS \"available_on\",\n  'Refund' AS \"transaction_type\",\n  \"refund\".\"refund_amount\" AS \"total\",\n  NULL AS \"net_pg_fee\",\n  NULL AS \"net_commission\",\n  \"booking\".\"asset_name\" AS \"description\",\n  \"booking\".\"company_id\" AS \"company_id\",\n  \"refund\".\"payout_id\" AS \"payout_id\",\n  \"booking\".\"booking_number\" AS \"booking_number\",\n  \"booking\".\"billing_first_name\" AS \"billing_first_name\",\n  \"booking\".\"billing_last_name\" AS \"billing_last_name\",\n  CONCAT(\"user\".\"first_name\",' ',\"user\".\"last_name\") AS \"user_full_name\",\n  (\"payout\".\"id\" is NOT Null AND \"payout\".\"status\" = 'PROCESSED') as \"is_settled\"\nFROM\n  \"refunds\" \"refund\"\nLEFT JOIN\n  \"bookings\" \"booking\"\n  ON \"refund\".\"booking_id\" = \"booking\".\"id\"\nLEFT JOIN\n  \"payouts\" \"payout\"\n  ON \"refund\".\"payout_id\" = \"payout\".\"id\"\nJOIN \n  \"users\" \"user\"\n  ON \"booking\".\"user_id\" = \"user\".\"id\"\nWHERE \n  \"refund\".\"deleted_at\" IS NULL\n  AND \"refund\".\"status\" = 'PROCESSED'"]);
    }

}
