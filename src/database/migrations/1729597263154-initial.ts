import { MigrationInterface, QueryRunner } from "typeorm";

export class Initial1729597263154 implements MigrationInterface {
    name = 'Initial1729597263154'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP INDEX "public"."IDX_9e7dbf46550a01424361b2ddc6"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_be3cde37dd31c5f0adedb03c3e"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_b3c8c6b8a2c632dc443c8dd3f4"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_fd7cf80fb2d593dc0d7ebd044a"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots" DROP CONSTRAINT "CHK_e41d7128018fd7093ddfb31b32"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots" DROP CONSTRAINT "CHK_79a768c2bfd8a847095e2392a5"
        `);
        await queryRunner.query(`
            CREATE TABLE "product_campaign" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "campaign_id" uuid,
                "product_id" uuid,
                CONSTRAINT "PK_a2ff844e0886ce009ee5f954d38" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_campaign" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "campaign_id" uuid,
                "experience_id" uuid,
                CONSTRAINT "PK_7a762a5c9425c92af9f7fdf57e6" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "campaign_codes" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "code" character varying(20) NOT NULL,
                "channel" character varying(50) NOT NULL,
                "is_active" boolean NOT NULL DEFAULT true,
                "max_uses" integer NOT NULL DEFAULT '1',
                "used_count" integer NOT NULL DEFAULT '0',
                "campaign_id" uuid,
                CONSTRAINT "UQ_bc6ff669b8246c98a42bf385305" UNIQUE ("code"),
                CONSTRAINT "PK_cf5d8a2599911bbcb8f77c50cda" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "product_experiences" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(250) NOT NULL,
                "description" character varying(5000) NOT NULL,
                "short_description" character varying(500) NOT NULL,
                "product_id" uuid NOT NULL,
                "experience_id" uuid NOT NULL,
                "is_active" boolean NOT NULL DEFAULT true,
                CONSTRAINT "PK_1cbbbb7aa4aca2d92cff684b3fc" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_47f668f2f01dfe978f49121122" ON "product_experiences" ("product_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_6a4afe1e295b694e4d50d75be1" ON "product_experiences" ("experience_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "product_experience_campaigns" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "product_experience_id" uuid NOT NULL,
                "campaign_id" uuid NOT NULL,
                CONSTRAINT "PK_7a97e2f246db50a9288e5dac237" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TYPE "public"."campaigns_status_enum" AS ENUM(
                'DRAFT',
                'SCHEDULED',
                'ACTIVE',
                'PAUSED',
                'COMPLETED',
                'CANCELLED'
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "campaigns" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(100) NOT NULL,
                "description" character varying(250) NOT NULL,
                "company_id" uuid NOT NULL,
                "start_date" date NOT NULL,
                "end_date" date NOT NULL,
                "status" "public"."campaigns_status_enum" NOT NULL DEFAULT 'DRAFT',
                "is_active" boolean NOT NULL DEFAULT true,
                "tags" text array NOT NULL DEFAULT '{}',
                "access_key" uuid NOT NULL DEFAULT uuid_generate_v4(),
                CONSTRAINT "UQ_6e487fdab2371e3d8b855f13573" UNIQUE ("access_key"),
                CONSTRAINT "PK_831e3fcd4fc45b4e4c3f57a9ee4" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_72f49d0ea545cc892c96fb2652" ON "campaigns" ("company_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "vendor_inventory" (
                "id" SERIAL NOT NULL,
                "identifier" character varying NOT NULL,
                "available_from" TIMESTAMP NOT NULL,
                "available_to" TIMESTAMP NOT NULL,
                "vendor_id" uuid,
                "product_id" uuid,
                CONSTRAINT "PK_04852ab05198b1588b3e5795782" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "vendor_inventory_booking" (
                "id" SERIAL NOT NULL,
                "start_date" TIMESTAMP NOT NULL,
                "end_date" TIMESTAMP NOT NULL,
                "vendor_inventory_id" integer,
                CONSTRAINT "PK_7ca5e40c1e24d171604df2159a5" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_388cd5b3b426399960e46a85ec" ON "training_slot_options" ("training_id", "start_time")
            WHERE "end_time" IS NULL
                AND "deleted_at" IS NULL
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_fe76e6dd8705b0ca4c6c5206a8" ON "training_custom_slots" ("schedule_id", "start_time")
            WHERE "end_time" IS NULL
                AND "deleted_at" IS NULL
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_3d296298ab3c8fd74e1ed6f08d" ON "experience_slot_options" ("experience_id", "start_time")
            WHERE "end_time" IS NULL
                AND "deleted_at" IS NULL
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_f387fc5bcaf740d602629c7fe2" ON "experience_custom_slots" ("schedule_id", "start_time")
            WHERE "end_time" IS NULL
                AND "deleted_at" IS NULL
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ADD CONSTRAINT "CHK_715ca5d3ff76dbf7e6254e13a2" CHECK ("booked_quantity" >= 0)
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ADD CONSTRAINT "CHK_7b2e523aec12791662dd52f077" CHECK ("booked_quantity" >= 0)
        `);
        await queryRunner.query(`
            ALTER TABLE "product_campaign"
            ADD CONSTRAINT "FK_970b963e72b437092bb6a3b4834" FOREIGN KEY ("campaign_id") REFERENCES "campaigns"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_campaign"
            ADD CONSTRAINT "FK_7a62893199597a7335ae2c7c5ec" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_campaign"
            ADD CONSTRAINT "FK_a476a822bf505df780fc9e656ef" FOREIGN KEY ("campaign_id") REFERENCES "campaigns"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_campaign"
            ADD CONSTRAINT "FK_4e69886b27b5a254e3341eedf97" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "campaign_codes"
            ADD CONSTRAINT "FK_e9fabe8d601c1c95e7d68e1a7d5" FOREIGN KEY ("campaign_id") REFERENCES "campaigns"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_experiences"
            ADD CONSTRAINT "FK_ad5f8f45efcd026f2ba4968bd6b" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_experiences"
            ADD CONSTRAINT "FK_0117e5d9a999341f4f0c7f12ee2" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_experiences"
            ADD CONSTRAINT "FK_47f668f2f01dfe978f491211225" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_experiences"
            ADD CONSTRAINT "FK_6a4afe1e295b694e4d50d75be19" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_experience_campaigns"
            ADD CONSTRAINT "FK_5d9787ac55cc73f395f6759f472" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_experience_campaigns"
            ADD CONSTRAINT "FK_b4f9ba460cad59b826cd1b2c4ec" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_experience_campaigns"
            ADD CONSTRAINT "FK_9d47c404e4f36160b6a87ed0d35" FOREIGN KEY ("product_experience_id") REFERENCES "product_experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_experience_campaigns"
            ADD CONSTRAINT "FK_2fc3651c4c5f673115c8b6a7035" FOREIGN KEY ("campaign_id") REFERENCES "campaigns"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "campaigns"
            ADD CONSTRAINT "FK_1d2e2277574f500601cd30fd82a" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "campaigns"
            ADD CONSTRAINT "FK_842aef0bccd1eb6724b7cebedc0" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "campaigns"
            ADD CONSTRAINT "FK_72f49d0ea545cc892c96fb2652b" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "vendor_inventory"
            ADD CONSTRAINT "FK_565ee212cbbf2deeeb7cdf99c1d" FOREIGN KEY ("vendor_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "vendor_inventory"
            ADD CONSTRAINT "FK_df63eb8cbc01f8b6dea748de39f" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "vendor_inventory_booking"
            ADD CONSTRAINT "FK_4f14dd1c173a167bc53daf671cb" FOREIGN KEY ("vendor_inventory_id") REFERENCES "vendor_inventory"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "vendor_inventory_booking" DROP CONSTRAINT "FK_4f14dd1c173a167bc53daf671cb"
        `);
        await queryRunner.query(`
            ALTER TABLE "vendor_inventory" DROP CONSTRAINT "FK_df63eb8cbc01f8b6dea748de39f"
        `);
        await queryRunner.query(`
            ALTER TABLE "vendor_inventory" DROP CONSTRAINT "FK_565ee212cbbf2deeeb7cdf99c1d"
        `);
        await queryRunner.query(`
            ALTER TABLE "campaigns" DROP CONSTRAINT "FK_72f49d0ea545cc892c96fb2652b"
        `);
        await queryRunner.query(`
            ALTER TABLE "campaigns" DROP CONSTRAINT "FK_842aef0bccd1eb6724b7cebedc0"
        `);
        await queryRunner.query(`
            ALTER TABLE "campaigns" DROP CONSTRAINT "FK_1d2e2277574f500601cd30fd82a"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_experience_campaigns" DROP CONSTRAINT "FK_2fc3651c4c5f673115c8b6a7035"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_experience_campaigns" DROP CONSTRAINT "FK_9d47c404e4f36160b6a87ed0d35"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_experience_campaigns" DROP CONSTRAINT "FK_b4f9ba460cad59b826cd1b2c4ec"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_experience_campaigns" DROP CONSTRAINT "FK_5d9787ac55cc73f395f6759f472"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_experiences" DROP CONSTRAINT "FK_6a4afe1e295b694e4d50d75be19"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_experiences" DROP CONSTRAINT "FK_47f668f2f01dfe978f491211225"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_experiences" DROP CONSTRAINT "FK_0117e5d9a999341f4f0c7f12ee2"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_experiences" DROP CONSTRAINT "FK_ad5f8f45efcd026f2ba4968bd6b"
        `);
        await queryRunner.query(`
            ALTER TABLE "campaign_codes" DROP CONSTRAINT "FK_e9fabe8d601c1c95e7d68e1a7d5"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_campaign" DROP CONSTRAINT "FK_4e69886b27b5a254e3341eedf97"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_campaign" DROP CONSTRAINT "FK_a476a822bf505df780fc9e656ef"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_campaign" DROP CONSTRAINT "FK_7a62893199597a7335ae2c7c5ec"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_campaign" DROP CONSTRAINT "FK_970b963e72b437092bb6a3b4834"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots" DROP CONSTRAINT "CHK_7b2e523aec12791662dd52f077"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots" DROP CONSTRAINT "CHK_715ca5d3ff76dbf7e6254e13a2"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_f387fc5bcaf740d602629c7fe2"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_3d296298ab3c8fd74e1ed6f08d"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_fe76e6dd8705b0ca4c6c5206a8"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_388cd5b3b426399960e46a85ec"
        `);
        await queryRunner.query(`
            DROP TABLE "vendor_inventory_booking"
        `);
        await queryRunner.query(`
            DROP TABLE "vendor_inventory"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_72f49d0ea545cc892c96fb2652"
        `);
        await queryRunner.query(`
            DROP TABLE "campaigns"
        `);
        await queryRunner.query(`
            DROP TYPE "public"."campaigns_status_enum"
        `);
        await queryRunner.query(`
            DROP TABLE "product_experience_campaigns"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_6a4afe1e295b694e4d50d75be1"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_47f668f2f01dfe978f49121122"
        `);
        await queryRunner.query(`
            DROP TABLE "product_experiences"
        `);
        await queryRunner.query(`
            DROP TABLE "campaign_codes"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_campaign"
        `);
        await queryRunner.query(`
            DROP TABLE "product_campaign"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ADD CONSTRAINT "CHK_79a768c2bfd8a847095e2392a5" CHECK ((booked_quantity >= 0))
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ADD CONSTRAINT "CHK_e41d7128018fd7093ddfb31b32" CHECK ((booked_quantity >= 0))
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_fd7cf80fb2d593dc0d7ebd044a" ON "experience_custom_slots" ("schedule_id", "start_time")
            WHERE (
                    (end_time IS NULL)
                    AND (deleted_at IS NULL)
                )
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_b3c8c6b8a2c632dc443c8dd3f4" ON "experience_slot_options" ("experience_id", "start_time")
            WHERE (
                    (end_time IS NULL)
                    AND (deleted_at IS NULL)
                )
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_be3cde37dd31c5f0adedb03c3e" ON "training_custom_slots" ("schedule_id", "start_time")
            WHERE (
                    (end_time IS NULL)
                    AND (deleted_at IS NULL)
                )
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_9e7dbf46550a01424361b2ddc6" ON "training_slot_options" ("training_id", "start_time")
            WHERE (
                    (end_time IS NULL)
                    AND (deleted_at IS NULL)
                )
        `);
    }

}
