import { MigrationInterface, QueryRunner } from "typeorm";

export class Initial1726144493986 implements MigrationInterface {
    name = 'Initial1726144493986'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "roles" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "name" character varying(50) NOT NULL,
                CONSTRAINT "UQ_648e3f5447f725579d7d4ffdfb7" UNIQUE ("name"),
                CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "company_addresses" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(50) NOT NULL,
                "street_address" character varying(200) NOT NULL,
                "city" character varying(50) NOT NULL,
                "state" character varying(50) NOT NULL,
                "country" character varying(50) NOT NULL,
                "postal_code" character varying(20) NOT NULL,
                "is_verified" boolean NOT NULL DEFAULT false,
                "company_id" uuid NOT NULL,
                CONSTRAINT "PK_cff628c622ac2c8f5a1927356d5" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_12b2775ccaf8767e3232378aac" ON "company_addresses" ("company_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "company_verification" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "company_id" uuid NOT NULL,
                "verification_type" character varying NOT NULL,
                "verification_step" character varying NOT NULL,
                "verification_status" character varying NOT NULL,
                "id_number" character varying(50) NOT NULL,
                "count" integer NOT NULL,
                "meta_data" jsonb NOT NULL DEFAULT '{}',
                "is_admin_override" boolean NOT NULL DEFAULT false,
                CONSTRAINT "UQ_a81cc4da1230658f14549f632ce" UNIQUE ("company_id", "verification_type"),
                CONSTRAINT "PK_dd99705a7ba68b159bff9f5278f" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_c4c1d61aa6468554c7920a5d9d" ON "company_verification" ("company_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "companies" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(200) NOT NULL,
                "display_name" character varying(200) NOT NULL DEFAULT '',
                "description" character varying(2500),
                "website" character varying(200),
                "gst_number" character varying(50),
                "pan_number" character varying(20),
                "business_industry" character varying(100),
                "email" character varying(150) NOT NULL,
                "is_active" boolean NOT NULL DEFAULT true,
                "avg_rating" numeric(3, 2) NOT NULL DEFAULT '0',
                "logo" jsonb NOT NULL DEFAULT '{}',
                "country_code" character varying(5),
                "contact_number" character varying(12),
                "slug" character varying NOT NULL,
                "organization_type" character varying(50) NOT NULL DEFAULT 'COMPANY_PARTNERSHIP',
                "is_approved" boolean NOT NULL DEFAULT false,
                "is_identity_verified" boolean NOT NULL DEFAULT false,
                "is_address_verified" boolean NOT NULL DEFAULT false,
                "is_phone_verified" boolean NOT NULL DEFAULT false,
                "kyc_status" character varying(50) NOT NULL DEFAULT 'NOT_STARTED',
                "signature_base_path" character varying(200),
                "signature_file_name" character varying(50),
                "member_since" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "UQ_d0af6f5866201d5cb424767744a" UNIQUE ("email"),
                CONSTRAINT "UQ_b28b07d25e4324eee577de5496d" UNIQUE ("slug"),
                CONSTRAINT "PK_d4bc3e82a314fa9e29f652c2c22" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "user_role_companies" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "user_id" uuid,
                "role_id" uuid,
                "company_id" uuid,
                CONSTRAINT "UQ_985f6a70e5083a111fe61e2e70d" UNIQUE ("user_id", "role_id", "company_id"),
                CONSTRAINT "PK_c2c8e5bbb65c82fb4078a095989" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_6af9b4d4122e41a597ad8d39c0" ON "user_role_companies" ("user_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_9ca0b3d3c1dcd9aa78959f7e01" ON "user_role_companies" ("role_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_91ce7f02f0a96806b636b4dd40" ON "user_role_companies" ("company_id")
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_28c04901a3c8244b556146ba14" ON "user_role_companies" ("user_id", "role_id")
            WHERE "company_id" IS NULL
        `);
        await queryRunner.query(`
            CREATE TABLE "user_details" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "marital_status" character varying(50),
                "children" smallint,
                "interests" text array NOT NULL DEFAULT '{}',
                "user_id" uuid,
                CONSTRAINT "REL_ef1a1915f99bcf7a87049f7449" UNIQUE ("user_id"),
                CONSTRAINT "PK_fb08394d3f499b9e441cab9ca51" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_ef1a1915f99bcf7a87049f7449" ON "user_details" ("user_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "users" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid,
                "updated_by_id" uuid,
                "email" character varying(150) NOT NULL,
                "user_name" character varying,
                "first_name" character varying(50) NOT NULL,
                "last_name" character varying(50),
                "date_of_birth" date,
                "password" character varying(200),
                "country_code" character varying(5),
                "contact_number" character varying(12),
                "is_email_verified" boolean NOT NULL DEFAULT false,
                "is_phone_verified" boolean NOT NULL DEFAULT false,
                "auth_type" character varying NOT NULL DEFAULT 'PASSWORD',
                "password_reset_token" character varying(500),
                "profile_pic" jsonb NOT NULL DEFAULT '{}',
                "is_active" boolean NOT NULL DEFAULT true,
                "is_identity_verified" boolean NOT NULL DEFAULT false,
                "is_address_verified" boolean NOT NULL DEFAULT false,
                "avg_rating" numeric(3, 2) NOT NULL DEFAULT '0',
                "ratings_sum" integer NOT NULL DEFAULT '0',
                "ratings_count" integer NOT NULL DEFAULT '0',
                "kyc_status" character varying(50) NOT NULL DEFAULT 'NOT_STARTED',
                "trust_circles_completed" smallint NOT NULL DEFAULT '0',
                "joining_date" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "is_vendor" boolean NOT NULL DEFAULT false,
                CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"),
                CONSTRAINT "UQ_074a1f262efaca6aba16f7ed920" UNIQUE ("user_name"),
                CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "user_rating_stats" (
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "user_id" uuid NOT NULL,
                "rating_attribute_id" uuid NOT NULL,
                "sum" integer NOT NULL,
                "count" integer NOT NULL,
                CONSTRAINT "PK_f30304b85414a8382715a6b79bf" PRIMARY KEY ("user_id", "rating_attribute_id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_335e21c004f112a4d47038c771" ON "user_rating_stats" ("user_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_9e768a6aa98e050ab4edc06a93" ON "user_rating_stats" ("rating_attribute_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "user_rating_attributes" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(50) NOT NULL,
                "label" character varying(50) NOT NULL,
                CONSTRAINT "UQ_adc2db7be01d9d21c6d2f06822b" UNIQUE ("name"),
                CONSTRAINT "PK_c821ec07285706f8cd7d6c28fdf" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "user_review_ratings" (
                "review_id" uuid NOT NULL,
                "rating_attribute_id" uuid NOT NULL,
                "value" smallint NOT NULL,
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "PK_d1698cda5c5e770cb810d321f58" PRIMARY KEY ("review_id", "rating_attribute_id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_06904389ee393c1e3fe56e2709" ON "user_review_ratings" ("review_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_6e1ce7bdd205f592f4891a1d6b" ON "user_review_ratings" ("rating_attribute_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "user_reviews" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "user_id" uuid NOT NULL,
                "vendor_id" uuid NOT NULL,
                "booking_id" uuid NOT NULL,
                "review" character varying(250),
                CONSTRAINT "UQ_0b28af4ba92a3640845f2360634" UNIQUE ("user_id", "vendor_id", "booking_id"),
                CONSTRAINT "PK_24de027fbe1bf4d1c39817dc8da" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_45b284f6ff4be100a25480f154" ON "user_reviews" ("user_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_743cfee6046bb53196a1c61929" ON "user_reviews" ("vendor_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_88d08ddf84bcc888df96f35f70" ON "user_reviews" ("booking_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "user_addresses" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(50) NOT NULL,
                "street_address" character varying(200) NOT NULL,
                "city" character varying(50) NOT NULL,
                "state" character varying(50) NOT NULL,
                "country" character varying(50) NOT NULL,
                "postal_code" character varying(20) NOT NULL,
                "is_verified" boolean NOT NULL DEFAULT false,
                "user_id" uuid NOT NULL,
                "locality" character varying(200),
                "landmark" character varying(50),
                CONSTRAINT "PK_8abbeb5e3239ff7877088ffc25b" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_7a5100ce0548ef27a6f1533a5c" ON "user_addresses" ("user_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "user_verification" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "user_id" uuid NOT NULL,
                "verification_type" character varying NOT NULL,
                "verification_step" character varying NOT NULL,
                "verification_status" character varying NOT NULL,
                "id_number" character varying(50) NOT NULL,
                "count" integer NOT NULL,
                "meta_data" jsonb NOT NULL DEFAULT '{}',
                "is_admin_override" boolean NOT NULL DEFAULT false,
                CONSTRAINT "UQ_b09d2cce40e005ae334d7d7df23" UNIQUE ("user_id", "verification_type"),
                CONSTRAINT "PK_679edeb6fcfcbc4c094573e27e7" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_3d40c1993bffba775f0ffad0ca" ON "user_verification" ("user_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "category_images" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "category_id" uuid NOT NULL,
                "base_path" character varying(200) NOT NULL,
                "file_name" character varying(50) NOT NULL,
                "public_url" character varying(500) NOT NULL,
                "is_primary" boolean NOT NULL DEFAULT false,
                "group_tag" character varying(30),
                CONSTRAINT "PK_fd32228261460eca2567579ec42" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_59ed1b18d3a243accc6d0003ac" ON "category_images" ("category_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "categories" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(50) NOT NULL,
                "description" character varying(2500) NOT NULL,
                "short_description" character varying(200) NOT NULL,
                "slug" character varying NOT NULL,
                "display_priority" smallint NOT NULL,
                "popularity_index" integer NOT NULL DEFAULT '0',
                CONSTRAINT "UQ_420d9f679d41281f282f5bc7d09" UNIQUE ("slug"),
                CONSTRAINT "PK_24dbc6126a28ff948da33e97d3b" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "product_images" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "base_path" character varying(200) NOT NULL,
                "file_name" character varying(50) NOT NULL,
                "alt" character varying(100),
                "public_url" character varying(500) NOT NULL,
                "is_primary" boolean NOT NULL DEFAULT false,
                "group_tag" character varying(30),
                "product_id" uuid NOT NULL,
                CONSTRAINT "PK_1974264ea7265989af8392f63a1" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_4f166bb8c2bfcef2498d97b406" ON "product_images" ("product_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "product_info_sections" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "title" character varying(100) NOT NULL,
                "order" smallint NOT NULL DEFAULT '1',
                "description" character varying(2500) NOT NULL,
                "product_id" uuid NOT NULL,
                CONSTRAINT "CHK_91d26b1d9ee7e845dd408a3f62" CHECK ("order" > 0),
                CONSTRAINT "PK_6cc9ab9994b03bcb46b3581d3ac" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_ce7248d5d38f0333de958f6409" ON "product_info_sections" ("product_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "product_docs" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "upload_type" character varying NOT NULL,
                "base_path" character varying(200) NOT NULL,
                "file_name" character varying(50) NOT NULL,
                "public_url" character varying(500) NOT NULL,
                "product_id" uuid NOT NULL,
                "doc_title" character varying(50) NOT NULL,
                "order" smallint NOT NULL DEFAULT '1',
                CONSTRAINT "PK_1dd8bdeab9ad56ac30376fd865f" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_7baeff00cd7879452924022823" ON "product_docs" ("product_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "product_rating_stats" (
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "product_id" uuid NOT NULL,
                "rating_attribute_id" uuid NOT NULL,
                "sum" integer NOT NULL,
                "count" integer NOT NULL,
                CONSTRAINT "PK_9e50db014f0239903d16713425e" PRIMARY KEY ("product_id", "rating_attribute_id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_3b7d4f4ba31397c662bb1edb7a" ON "product_rating_stats" ("product_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_df81139d2bacff3ced103d6e19" ON "product_rating_stats" ("rating_attribute_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "product_rating_attributes" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(50) NOT NULL,
                "label" character varying(50) NOT NULL,
                CONSTRAINT "UQ_da865102a1195e05303475bdff6" UNIQUE ("name"),
                CONSTRAINT "PK_386b9406cf6241652a9ed8b2100" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "product_review_ratings" (
                "review_id" uuid NOT NULL,
                "rating_attribute_id" uuid NOT NULL,
                "value" smallint NOT NULL,
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "PK_3814f923d1e29fc2c95a408b16f" PRIMARY KEY ("review_id", "rating_attribute_id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "product_reviews" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "user_id" uuid NOT NULL,
                "product_id" uuid NOT NULL,
                "booking_id" uuid NOT NULL,
                "parent_review_id" uuid,
                "review" character varying(250),
                "review_type" character varying(50) NOT NULL DEFAULT 'REVIEW',
                CONSTRAINT "UQ_20bcd462489baad7be6fb129fa6" UNIQUE (
                    "user_id",
                    "product_id",
                    "booking_id",
                    "review_type"
                ),
                CONSTRAINT "PK_67c1501aea1b0633ec441b00bd5" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_8306941b81cb5be7d521bdc083" ON "product_reviews" ("user_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_1d3fbb451c2b63d0a763f3ff5b" ON "product_reviews" ("product_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_26354d574280cc5b56f3a2d19a" ON "product_reviews" ("booking_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_82d6cbfb203868fc18417d238d" ON "product_reviews" ("parent_review_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "product_price_options" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(50) NOT NULL,
                "description" character varying(50) NOT NULL,
                "price" numeric(15, 2) NOT NULL DEFAULT '0',
                "is_default" boolean NOT NULL DEFAULT false,
                "product_id" uuid NOT NULL,
                CONSTRAINT "UQ_f59a2325c896d8a342b4683fa7a" UNIQUE ("name", "product_id"),
                CONSTRAINT "PK_3e8e637bee09883477eaf18ee2e" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_6d30d1b37c234ba19bf8a58eac" ON "product_price_options" ("product_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "product_custom_prices" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "price" numeric(15, 2) NOT NULL DEFAULT '0',
                "price_option_id" uuid NOT NULL,
                "schedule_id" uuid NOT NULL,
                CONSTRAINT "PK_b697f192d87c179575379efbd65" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_3c4f64b0efb6b9c24881d5e9d7" ON "product_custom_prices" ("price_option_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_ade1363fca4505ad29e2e23755" ON "product_custom_prices" ("schedule_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "product_schedule" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "date" date NOT NULL,
                "booked_quantity" smallint NOT NULL DEFAULT '0',
                "product_id" uuid NOT NULL,
                "status" character varying(50) NOT NULL,
                CONSTRAINT "UQ_c341e7b601c61a51242d08092d2" UNIQUE ("date", "product_id"),
                CONSTRAINT "PK_2622f882d9c67189c4437b2fea9" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_0a9812942542b75d849d915e71" ON "product_schedule" ("product_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "product_referrals" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "user_id" uuid,
                "email" character varying(150) NOT NULL,
                "product_id" uuid NOT NULL,
                "message" character varying(250),
                "source" character varying NOT NULL,
                "request_status" character varying NOT NULL,
                CONSTRAINT "UQ_19bebb76709bb5f772f5086d046" UNIQUE ("email", "product_id"),
                CONSTRAINT "PK_56685b6a2db5038b6ad7f5143b8" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_c09a95bffa6559e7db1e9548cf" ON "product_referrals" ("user_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_27d166edd89dc5f86eaff75ce5" ON "product_referrals" ("product_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "product_refund_policy" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "value" smallint NOT NULL,
                "days" smallint NOT NULL,
                "hours" smallint NOT NULL,
                "order" smallint NOT NULL,
                "product_id" uuid NOT NULL,
                CONSTRAINT "PK_3239151aff002a86a0ae1794a08" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_730d0e87f5481ceb3cbb7b00a4" ON "product_refund_policy" ("product_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "products" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(250) NOT NULL,
                "description" character varying(5000) NOT NULL,
                "short_description" character varying(500) NOT NULL,
                "company_id" uuid NOT NULL,
                "category_id" uuid NOT NULL,
                "tags" text array NOT NULL DEFAULT '{}',
                "base_price" numeric(15, 2) NOT NULL DEFAULT '0',
                "minimum_price" numeric(15, 2),
                "maximum_price" numeric(15, 2),
                "commission" numeric(6, 2) DEFAULT '10',
                "tax_slab_id" uuid,
                "min_days" smallint NOT NULL,
                "max_days" smallint NOT NULL,
                "turn_around" smallint NOT NULL DEFAULT '0',
                "delivery_time" smallint NOT NULL DEFAULT '0',
                "actual_price" numeric(15, 2),
                "date_range" daterange,
                "quantity" smallint NOT NULL,
                "location_list" jsonb NOT NULL DEFAULT '[]',
                "slug" character varying NOT NULL,
                "display_priority" smallint NOT NULL,
                "avg_rating" numeric(3, 2) NOT NULL DEFAULT '0',
                "ratings_sum" integer NOT NULL DEFAULT '0',
                "ratings_count" integer NOT NULL DEFAULT '0',
                "refund_remarks" character varying(250),
                "status" character varying NOT NULL,
                "is_request_only" boolean NOT NULL DEFAULT false,
                "referral_code" character varying,
                "is_refundable" boolean,
                "is_approved" boolean NOT NULL DEFAULT false,
                CONSTRAINT "UQ_464f927ae360106b783ed0b4106" UNIQUE ("slug"),
                CONSTRAINT "CHK_a155ec89b3bbe7187887b766a4" CHECK (
                    "commission" >= 0
                    and "commission" <= 100
                ),
                CONSTRAINT "CHK_95ff60fe479feba08541c06e00" CHECK ("base_price" > 0),
                CONSTRAINT "PK_0806c755e0aca124e67c0cf6d7d" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_b417f1726f6ccafb18730adffb" ON "products" ("company_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_9a5f6868c96e0069e699f33e12" ON "products" ("category_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "product_service_locations" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "product_id" uuid,
                "service_location_id" uuid,
                CONSTRAINT "UQ_63e780465bba6e9629891ff6626" UNIQUE ("product_id", "service_location_id"),
                CONSTRAINT "PK_92b9278c7e0a0fac60276f645f3" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_edc39bbee91705bb35b45d3dbc" ON "product_service_locations" ("product_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_0803a02a8bf9997c8a5192da74" ON "product_service_locations" ("service_location_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "service_locations" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(50) NOT NULL,
                "address" character varying(200) NOT NULL,
                "lat" double precision,
                "long" double precision,
                "city" character varying(50) NOT NULL,
                "state" character varying(50) NOT NULL,
                "slug" character varying NOT NULL,
                "is_enabled" boolean NOT NULL DEFAULT true,
                CONSTRAINT "UQ_a7ffb8dccf536fac81ed086691c" UNIQUE ("slug"),
                CONSTRAINT "PK_554101dd23c1a9b53e85fb18e68" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "company_contacts" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "company_id" uuid NOT NULL,
                "name" character varying(110) NOT NULL,
                "email" character varying(150),
                "country_code" character varying(5) NOT NULL,
                "contact_number" character varying(12) NOT NULL,
                "is_email_verified" boolean NOT NULL DEFAULT false,
                "is_phone_verified" boolean NOT NULL DEFAULT false,
                "is_admin" boolean NOT NULL DEFAULT false,
                CONSTRAINT "UQ_040a76a702fe7bb26920b285a9a" UNIQUE ("company_id", "name"),
                CONSTRAINT "PK_55ee932d165c8f0633650231f61" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_50edce2ca98cee788f870831da" ON "company_contacts" ("company_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "company_bank_accounts" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "bank_name" character varying(200) NOT NULL,
                "account_number" character varying(18) NOT NULL,
                "ifsc_code" character varying(20) NOT NULL,
                "account_holder" character varying(110) NOT NULL,
                "account_type" character varying(20) NOT NULL,
                "is_primary" boolean NOT NULL DEFAULT false,
                "is_verified" boolean NOT NULL DEFAULT false,
                "company_id" uuid NOT NULL,
                CONSTRAINT "PK_6a40f8fb5886f6345a98ef47157" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_7e565bb04022376bf27ad10fc0" ON "company_bank_accounts" ("company_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "certificates" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "user_id" uuid NOT NULL,
                "booking_id" uuid NOT NULL,
                "asset_id" uuid NOT NULL,
                "certificate_number" character varying NOT NULL,
                "full_name" character varying(110) NOT NULL,
                "company_name" character varying(200) NOT NULL,
                "asset_name" character varying(250) NOT NULL,
                "asset_type" character varying(50) NOT NULL,
                "remarks" character varying(100),
                "is_public" boolean NOT NULL DEFAULT false,
                "is_downloadable" boolean NOT NULL DEFAULT false,
                "base_path" character varying(200) NOT NULL,
                "file_name" character varying(50) NOT NULL,
                CONSTRAINT "UQ_0387224f2281652909605da2940" UNIQUE ("certificate_number"),
                CONSTRAINT "PK_e4c7e31e2144300bea7d89eb165" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_88f90b1b9c635c14271e509cec" ON "certificates" ("user_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_529786c23a097d1983bda57022" ON "certificates" ("booking_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "training_images" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "base_path" character varying(200) NOT NULL,
                "file_name" character varying(50) NOT NULL,
                "alt" character varying(100),
                "public_url" character varying(500) NOT NULL,
                "is_primary" boolean NOT NULL DEFAULT false,
                "group_tag" character varying(30),
                "training_id" uuid NOT NULL,
                CONSTRAINT "PK_ce6f136c126a07e6e2ce09e9d9d" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_e9f0a2a3ffeb5de8e5fb0e9a8a" ON "training_images" ("training_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "training_info_sections" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "title" character varying(100) NOT NULL,
                "order" smallint NOT NULL DEFAULT '1',
                "description" character varying(2500) NOT NULL,
                "training_id" uuid NOT NULL,
                CONSTRAINT "CHK_20d372eedb32d1acb23df678c6" CHECK ("order" > 0),
                CONSTRAINT "PK_149d493161bf30ca31f8b8f73c8" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_ffe3369bece3a480d37ee66905" ON "training_info_sections" ("training_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "training_docs" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "upload_type" character varying NOT NULL,
                "base_path" character varying(200) NOT NULL,
                "file_name" character varying(50) NOT NULL,
                "public_url" character varying(500) NOT NULL,
                "training_id" uuid NOT NULL,
                "doc_title" character varying(50) NOT NULL,
                "order" smallint NOT NULL DEFAULT '1',
                CONSTRAINT "PK_8fa4aaa55df5801ff1b942e4f78" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_85f8a98ff8db1eabd8bde60141" ON "training_docs" ("training_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "training_locations" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(50) NOT NULL,
                "address" character varying(200) NOT NULL,
                "lat" double precision,
                "long" double precision,
                "city" character varying(50) NOT NULL,
                "state" character varying(50) NOT NULL,
                "training_id" uuid NOT NULL,
                CONSTRAINT "REL_e0e3cec799945105ab4d302fb0" UNIQUE ("training_id"),
                CONSTRAINT "PK_c46d7ff08dc545d66f3ab057efe" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_e0e3cec799945105ab4d302fb0" ON "training_locations" ("training_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "training_rating_stats" (
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "training_id" uuid NOT NULL,
                "rating_attribute_id" uuid NOT NULL,
                "sum" integer NOT NULL,
                "count" integer NOT NULL,
                CONSTRAINT "PK_dc413ac7fc58a0ee5ec25e1e42d" PRIMARY KEY ("training_id", "rating_attribute_id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_c38d1cb347867330b2aaf02620" ON "training_rating_stats" ("training_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_add1beaeb87876d7a11c0a13f6" ON "training_rating_stats" ("rating_attribute_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "training_rating_attributes" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(50) NOT NULL,
                "label" character varying(50) NOT NULL,
                CONSTRAINT "UQ_9924dd53fc336e673118d01a160" UNIQUE ("name"),
                CONSTRAINT "PK_2786d83abb4275434571173d6da" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "training_review_ratings" (
                "review_id" uuid NOT NULL,
                "rating_attribute_id" uuid NOT NULL,
                "value" smallint NOT NULL,
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "PK_a076500f0e31af54eecb4c64ee0" PRIMARY KEY ("review_id", "rating_attribute_id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "training_reviews" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "user_id" uuid NOT NULL,
                "training_id" uuid NOT NULL,
                "booking_id" uuid NOT NULL,
                "parent_review_id" uuid,
                "review" character varying(250),
                "review_type" character varying(50) NOT NULL DEFAULT 'REVIEW',
                CONSTRAINT "PK_03377c302e45f3516d989bc7231" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_50852e62196afc5ed8f77c436d" ON "training_reviews" ("user_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_aad9d84d980a9d126e4b6a6564" ON "training_reviews" ("training_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_0f811822559fb32403d0f6f989" ON "training_reviews" ("booking_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_756fdaa6a25fe53d1452a6bd42" ON "training_reviews" ("parent_review_id")
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_e842f86a596348a4abec6d953a" ON "training_reviews" ("user_id", "booking_id", "review_type")
            WHERE "deleted_at" IS NULL
        `);
        await queryRunner.query(`
            CREATE TABLE "training_referrals" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "user_id" uuid,
                "email" character varying(150) NOT NULL,
                "training_id" uuid NOT NULL,
                "message" character varying(250),
                "source" character varying NOT NULL,
                "request_status" character varying NOT NULL,
                CONSTRAINT "UQ_b66af6374cade01f701b4f94eba" UNIQUE ("email", "training_id"),
                CONSTRAINT "PK_b450a312194f6a6371c08aeefd8" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_ad51ec2634da97d82a7bb75041" ON "training_referrals" ("user_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_9cefe12fa823edf1121b4b5a4a" ON "training_referrals" ("training_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "training_refund_policy" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "value" smallint NOT NULL,
                "days" smallint NOT NULL,
                "hours" smallint NOT NULL,
                "order" smallint NOT NULL,
                "training_id" uuid NOT NULL,
                CONSTRAINT "PK_fb9001b6622deeee6531199eadc" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_b0b27f671ca9018f1f2a34b6f8" ON "training_refund_policy" ("training_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "trainings" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(250) NOT NULL,
                "description" character varying(5000) NOT NULL,
                "short_description" character varying(500) NOT NULL,
                "company_id" uuid NOT NULL,
                "category_id" uuid NOT NULL,
                "tags" text array NOT NULL DEFAULT '{}',
                "booking_price" numeric(15, 2) NOT NULL DEFAULT '0',
                "minimum_price" numeric(15, 2),
                "maximum_price" numeric(15, 2),
                "commission" numeric(6, 2),
                "tax_slab_id" uuid,
                "date_range" daterange,
                "quantity" smallint NOT NULL,
                "location_list" jsonb NOT NULL DEFAULT '[]',
                "slug" character varying NOT NULL,
                "display_priority" smallint NOT NULL,
                "avg_rating" numeric(3, 2) NOT NULL DEFAULT '0',
                "ratings_sum" integer NOT NULL DEFAULT '0',
                "ratings_count" integer NOT NULL DEFAULT '0',
                "refund_remarks" character varying(250),
                "status" character varying NOT NULL,
                "is_request_only" boolean NOT NULL DEFAULT false,
                "referral_code" character varying,
                "is_refundable" boolean,
                "is_approved" boolean NOT NULL DEFAULT false,
                "is_multiday" boolean NOT NULL DEFAULT false,
                "is_recurring" boolean NOT NULL DEFAULT false,
                "duration" smallint NOT NULL DEFAULT '1',
                "listing_date" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "UQ_0aeac0927284342bb38bef98599" UNIQUE ("slug"),
                CONSTRAINT "CHK_53a9a5c91d4a235bc508ad3dde" CHECK (
                    "commission" >= 0
                    and "commission" <= 100
                ),
                CONSTRAINT "CHK_d17317b6a4bd49960a90f610ea" CHECK ("quantity" > 0),
                CONSTRAINT "CHK_da795059c28cc0b3339bee5d6d" CHECK ("booking_price" > 0),
                CONSTRAINT "PK_b67237502b175163e47dc85018d" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_15b5414d7db4683f1654b3ff0a" ON "trainings" ("company_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_6ec01ab63c4b9dd52ba6f22c37" ON "trainings" ("category_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "training_certificate_options" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(100) NOT NULL,
                "logo" jsonb NOT NULL DEFAULT '{}',
                "training_id" uuid NOT NULL,
                CONSTRAINT "UQ_0bce85cf0aa60498ff7a5e17345" UNIQUE ("name", "training_id"),
                CONSTRAINT "PK_4f3a2324e2b10813833daf6cedf" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_6625b28eccde3b23f0af6fdd53" ON "training_certificate_options" ("training_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_certificate_options" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(100) NOT NULL,
                "logo" jsonb NOT NULL DEFAULT '{}',
                "experience_id" uuid NOT NULL,
                CONSTRAINT "UQ_0b6089578280cadfc87e0dfb333" UNIQUE ("name", "experience_id"),
                CONSTRAINT "PK_20bdcba0f5b397337977b31df91" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_9e93d1e4246632fb33fe00f59b" ON "experience_certificate_options" ("experience_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "vendor_requests" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "email" character varying(150) NOT NULL,
                "name" character varying(110) NOT NULL,
                "country_code" character varying(5),
                "contact_number" character varying(12),
                "description" character varying(500) NOT NULL,
                "website" character varying(200),
                "business_industry" character varying(100) NOT NULL,
                "status" character varying NOT NULL DEFAULT 'NEW',
                "company_id" uuid,
                "vendor_id" uuid,
                "organization_type" character varying(50) NOT NULL DEFAULT 'COMPANY_PARTNERSHIP',
                CONSTRAINT "REL_528c04a4379107f5a96b3d2f19" UNIQUE ("company_id"),
                CONSTRAINT "REL_14a3f07ce47b9e4f0ecc23ac55" UNIQUE ("vendor_id"),
                CONSTRAINT "PK_9eabd13d4d98baadad81c73d7c8" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_528c04a4379107f5a96b3d2f19" ON "vendor_requests" ("company_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_14a3f07ce47b9e4f0ecc23ac55" ON "vendor_requests" ("vendor_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "referral_history" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "created_by_id" uuid NOT NULL,
                "referral_id" uuid NOT NULL,
                "asset_type" character varying(50) NOT NULL,
                "action" character varying(50) NOT NULL,
                "request_status" character varying(50) NOT NULL,
                CONSTRAINT "PK_a09e5fca033f189bd757a535e9f" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "support_requests" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "email" character varying(150) NOT NULL,
                "subject" character varying(50) NOT NULL,
                "query" character varying(500) NOT NULL,
                "user_id" uuid,
                CONSTRAINT "PK_a9ce3cdbad0970597a07ab5db97" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "faq_categories" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(50) NOT NULL,
                CONSTRAINT "UQ_69f0114951285ed69ab750f35c8" UNIQUE ("name"),
                CONSTRAINT "PK_c3a7f838a99baed5cbcbc5372db" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "faq" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "title" character varying(200) NOT NULL,
                "description" character varying(500) NOT NULL,
                "category_id" uuid NOT NULL,
                CONSTRAINT "PK_d6f5a52b1a96dd8d0591f9fbc47" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_3f3f88890b5286bf53f9e3fb6b" ON "faq" ("category_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "training_wishlist" (
                "training_id" uuid NOT NULL,
                "user_id" uuid NOT NULL,
                CONSTRAINT "PK_6a9c0400a00be1505f4c6f66917" PRIMARY KEY ("training_id", "user_id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_d7cf35dd78a6e3e676d97e1408" ON "training_wishlist" ("training_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_500c195b88668685af5e510e8a" ON "training_wishlist" ("user_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "training_price_options" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(50) NOT NULL,
                "description" character varying(50) NOT NULL,
                "price" numeric(15, 2) NOT NULL DEFAULT '0',
                "is_default" boolean NOT NULL DEFAULT false,
                "training_id" uuid NOT NULL,
                CONSTRAINT "UQ_2e908d56805bb28d53430840860" UNIQUE ("name", "training_id"),
                CONSTRAINT "PK_e6e11922ab01686dbd22424a414" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_29b712a84a366034475d5a4cad" ON "training_price_options" ("training_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "training_slot_options" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(50) NOT NULL,
                "start_time" TIME WITH TIME ZONE NOT NULL,
                "end_time" TIME WITH TIME ZONE,
                "quantity" smallint NOT NULL,
                "is_all_day" boolean NOT NULL DEFAULT false,
                "is_default" boolean NOT NULL DEFAULT false,
                "training_id" uuid NOT NULL,
                CONSTRAINT "UQ_474e23c40e0799d6795ed8c1109" UNIQUE ("name", "training_id"),
                CONSTRAINT "PK_c6f3cb1ca5b05db1c10a7ad28e0" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_cc9caffd6ccdb058796a62c384" ON "training_slot_options" ("training_id")
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_388cd5b3b426399960e46a85ec" ON "training_slot_options" ("training_id", "start_time")
            WHERE "end_time" IS NULL
                AND "deleted_at" IS NULL
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_297fc61205fb532cbd25c817ab" ON "training_slot_options" ("start_time", "end_time", "training_id")
            WHERE "deleted_at" IS NULL
        `);
        await queryRunner.query(`
            CREATE TABLE "training_custom_prices" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "price" numeric(15, 2) NOT NULL DEFAULT '0',
                "name" character varying(50),
                "description" character varying(50),
                "price_option_id" uuid NOT NULL,
                "slot_id" uuid NOT NULL,
                "is_active" boolean NOT NULL DEFAULT true,
                CONSTRAINT "UQ_4d5a11cad837bbc86b7242a3104" UNIQUE ("slot_id", "price_option_id"),
                CONSTRAINT "PK_9001de4cf637e975188aeb1564e" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_3609a6a748913b81d1eaa941bd" ON "training_custom_prices" ("price_option_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_5261491ef57ffb992ef027d742" ON "training_custom_prices" ("slot_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "training_custom_slots" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "start_time" TIME WITH TIME ZONE NOT NULL,
                "end_time" TIME WITH TIME ZONE,
                "quantity" smallint NOT NULL,
                "booked_quantity" smallint NOT NULL DEFAULT '0',
                "status" character varying(50) NOT NULL DEFAULT 'AVAILABLE',
                "slot_option_id" uuid NOT NULL,
                "schedule_id" uuid NOT NULL,
                "is_all_day" boolean NOT NULL DEFAULT false,
                CONSTRAINT "UQ_e36b1ddc8c2f7021af59ffa7232" UNIQUE ("slot_option_id", "schedule_id"),
                CONSTRAINT "CHK_715ca5d3ff76dbf7e6254e13a2" CHECK ("booked_quantity" >= 0),
                CONSTRAINT "CHK_fc4af620b24b01e07af88b6616" CHECK ("booked_quantity" <= "quantity"),
                CONSTRAINT "PK_356f0e2dfb16a3eb463f488a4ce" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_6bdc6cacb2d8b3de9668283b57" ON "training_custom_slots" ("slot_option_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_7e2cf86409f802186bb53f3ed2" ON "training_custom_slots" ("schedule_id")
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_fe76e6dd8705b0ca4c6c5206a8" ON "training_custom_slots" ("schedule_id", "start_time")
            WHERE "end_time" IS NULL
                AND "deleted_at" IS NULL
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_d354690624c2cfa02dc68936e5" ON "training_custom_slots" ("start_time", "end_time", "schedule_id")
            WHERE "deleted_at" IS NULL
        `);
        await queryRunner.query(`
            CREATE TABLE "training_schedule" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "start_date" date NOT NULL,
                "end_date" date NOT NULL,
                "training_id" uuid NOT NULL,
                "status" character varying(50) NOT NULL,
                CONSTRAINT "UQ_40787c89ff904c638b54f40fe9e" UNIQUE ("start_date", "end_date", "training_id"),
                CONSTRAINT "PK_39b542bfe3e14dc6814102b67ae" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_af8a3d82c98963b6a4f392c27a" ON "training_schedule" ("training_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "training_status_history" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "created_by_id" uuid NOT NULL,
                "status" character varying(50) NOT NULL,
                "remarks" character varying(250),
                "training_id" uuid NOT NULL,
                CONSTRAINT "PK_bfd3348f26ef161a45e1e2d80bb" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_15d8bd82c0632a5321c5e6d2b1" ON "training_status_history" ("training_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_images" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "base_path" character varying(200) NOT NULL,
                "file_name" character varying(50) NOT NULL,
                "alt" character varying(100),
                "public_url" character varying(500) NOT NULL,
                "is_primary" boolean NOT NULL DEFAULT false,
                "group_tag" character varying(30),
                "experience_id" uuid NOT NULL,
                CONSTRAINT "PK_394d25f11c504140af32466a91a" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_d66b47af0e0436237b421bea8c" ON "experience_images" ("experience_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_info_sections" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "title" character varying(100) NOT NULL,
                "order" smallint NOT NULL DEFAULT '1',
                "description" character varying(2500) NOT NULL,
                "experience_id" uuid NOT NULL,
                CONSTRAINT "CHK_79123fae4b8ab483dd792af8c9" CHECK ("order" > 0),
                CONSTRAINT "PK_5b87054e7528172845f05c3fdb0" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_9936434bd1993f782b74f20f0b" ON "experience_info_sections" ("experience_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_docs" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "upload_type" character varying NOT NULL,
                "base_path" character varying(200) NOT NULL,
                "file_name" character varying(50) NOT NULL,
                "public_url" character varying(500) NOT NULL,
                "experience_id" uuid NOT NULL,
                "doc_title" character varying(50) NOT NULL,
                "order" smallint NOT NULL DEFAULT '1',
                CONSTRAINT "PK_395322c6228fc26588f1cada651" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_d8fc05da50c6d18a96ab1e661b" ON "experience_docs" ("experience_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_locations" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(50) NOT NULL,
                "address" character varying(200) NOT NULL,
                "lat" double precision,
                "long" double precision,
                "city" character varying(50) NOT NULL,
                "state" character varying(50) NOT NULL,
                "experience_id" uuid NOT NULL,
                CONSTRAINT "REL_2c914491799d897fc0bbe8b79d" UNIQUE ("experience_id"),
                CONSTRAINT "PK_cc1efafb6f0c5ef8db7e2dabef2" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_2c914491799d897fc0bbe8b79d" ON "experience_locations" ("experience_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_rating_stats" (
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "experience_id" uuid NOT NULL,
                "rating_attribute_id" uuid NOT NULL,
                "sum" integer NOT NULL,
                "count" integer NOT NULL,
                CONSTRAINT "PK_1ef30b696b09aa26bac37b1ca36" PRIMARY KEY ("experience_id", "rating_attribute_id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_7e57124c00faaffbea7a79cab4" ON "experience_rating_stats" ("experience_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_62d4b03152dbd9a534096b31e2" ON "experience_rating_stats" ("rating_attribute_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_rating_attributes" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(50) NOT NULL,
                "label" character varying(50) NOT NULL,
                CONSTRAINT "UQ_315bbb3facdca73afded7edcfa1" UNIQUE ("name"),
                CONSTRAINT "PK_a20b62531f334573f449830b77a" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_review_ratings" (
                "review_id" uuid NOT NULL,
                "rating_attribute_id" uuid NOT NULL,
                "value" smallint NOT NULL,
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "PK_87d9742e14d6dbfa617a4352752" PRIMARY KEY ("review_id", "rating_attribute_id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_reviews" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "user_id" uuid NOT NULL,
                "experience_id" uuid NOT NULL,
                "booking_id" uuid NOT NULL,
                "parent_review_id" uuid,
                "review" character varying(250),
                "review_type" character varying(50) NOT NULL DEFAULT 'REVIEW',
                CONSTRAINT "PK_d01117127db4ee142f5780a9b87" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_b9e579d99397dc29b4d02929ba" ON "experience_reviews" ("user_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_a0d1d4b508a9e895475ed16759" ON "experience_reviews" ("experience_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_815055590821a895d1e6c38e51" ON "experience_reviews" ("booking_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_2c48047279b6bfaebd39597cfc" ON "experience_reviews" ("parent_review_id")
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_71b87b314e73cb99b2eccc2d83" ON "experience_reviews" ("user_id", "booking_id", "review_type")
            WHERE "deleted_at" IS NULL
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_referrals" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "user_id" uuid,
                "email" character varying(150) NOT NULL,
                "experience_id" uuid NOT NULL,
                "message" character varying(250),
                "source" character varying NOT NULL,
                "request_status" character varying NOT NULL,
                CONSTRAINT "UQ_a1ac6710779401ab9c430b0e4f0" UNIQUE ("email", "experience_id"),
                CONSTRAINT "PK_2666d9ed6da4d5c68e340431de6" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_8365a12027251391a37e8e12ab" ON "experience_referrals" ("user_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_54da660fa88e41ed37cf25f081" ON "experience_referrals" ("experience_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_refund_policy" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "value" smallint NOT NULL,
                "days" smallint NOT NULL,
                "hours" smallint NOT NULL,
                "order" smallint NOT NULL,
                "experience_id" uuid NOT NULL,
                CONSTRAINT "PK_20014a7d9b47af57f8c31436c28" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_256d5e4c594294acb556447ae0" ON "experience_refund_policy" ("experience_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "experiences" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(250) NOT NULL,
                "description" character varying(5000) NOT NULL,
                "short_description" character varying(500) NOT NULL,
                "company_id" uuid NOT NULL,
                "category_id" uuid NOT NULL,
                "tags" text array NOT NULL DEFAULT '{}',
                "booking_price" numeric(15, 2) NOT NULL DEFAULT '0',
                "minimum_price" numeric(15, 2),
                "maximum_price" numeric(15, 2),
                "commission" numeric(6, 2),
                "tax_slab_id" uuid,
                "date_range" daterange,
                "quantity" smallint NOT NULL,
                "location_list" jsonb NOT NULL DEFAULT '[]',
                "slug" character varying NOT NULL,
                "display_priority" smallint NOT NULL,
                "avg_rating" numeric(3, 2) NOT NULL DEFAULT '0',
                "ratings_sum" integer NOT NULL DEFAULT '0',
                "ratings_count" integer NOT NULL DEFAULT '0',
                "refund_remarks" character varying(250),
                "status" character varying NOT NULL,
                "is_request_only" boolean NOT NULL DEFAULT false,
                "referral_code" character varying,
                "is_refundable" boolean,
                "is_approved" boolean NOT NULL DEFAULT false,
                "is_multiday" boolean NOT NULL DEFAULT false,
                "is_recurring" boolean NOT NULL DEFAULT false,
                "duration" smallint NOT NULL DEFAULT '1',
                "listing_date" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "UQ_30f1738771b90de0864ac67116f" UNIQUE ("slug"),
                CONSTRAINT "CHK_09626938926d4bdaf3a2b1ab71" CHECK (
                    "commission" >= 0
                    and "commission" <= 100
                ),
                CONSTRAINT "CHK_0bbd350fed77b66d144ec66d0f" CHECK ("booking_price" > 0),
                CONSTRAINT "PK_884f0913a63882712ea578e7c85" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_2eaa2548147ed186b5250eff00" ON "experiences" ("company_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_13109601470eeaa7549a00d537" ON "experiences" ("category_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_wishlist" (
                "experience_id" uuid NOT NULL,
                "user_id" uuid NOT NULL,
                CONSTRAINT "PK_66e5b9e1f252b406d9611054129" PRIMARY KEY ("experience_id", "user_id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_79f16169085411340c6c072be8" ON "experience_wishlist" ("experience_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_ff4b38cc97f906f4c80af7d9b6" ON "experience_wishlist" ("user_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_slot_options" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(50) NOT NULL,
                "start_time" TIME WITH TIME ZONE NOT NULL,
                "end_time" TIME WITH TIME ZONE,
                "quantity" smallint NOT NULL,
                "is_all_day" boolean NOT NULL DEFAULT false,
                "is_default" boolean NOT NULL DEFAULT false,
                "experience_id" uuid NOT NULL,
                CONSTRAINT "UQ_9a0f57c23e688b0d904b82135a5" UNIQUE ("name", "experience_id"),
                CONSTRAINT "PK_83eba94e8f317a670bc36435146" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_7e664ef4634c25c6e5a6a2faad" ON "experience_slot_options" ("experience_id")
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_3d296298ab3c8fd74e1ed6f08d" ON "experience_slot_options" ("experience_id", "start_time")
            WHERE "end_time" IS NULL
                AND "deleted_at" IS NULL
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_b20c40e2728958969cfc47cae9" ON "experience_slot_options" ("start_time", "end_time", "experience_id")
            WHERE "deleted_at" IS NULL
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_schedule" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "start_date" date NOT NULL,
                "end_date" date NOT NULL,
                "experience_id" uuid NOT NULL,
                "status" character varying(50) NOT NULL,
                CONSTRAINT "UQ_b17a60484dbd334c4d234e4a93a" UNIQUE ("start_date", "end_date", "experience_id"),
                CONSTRAINT "PK_f931e4e6a2e730b17eab2307c10" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_82e1f2f063c333ca60e8755fb5" ON "experience_schedule" ("experience_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_custom_slots" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "start_time" TIME WITH TIME ZONE NOT NULL,
                "end_time" TIME WITH TIME ZONE,
                "quantity" smallint NOT NULL,
                "booked_quantity" smallint NOT NULL DEFAULT '0',
                "status" character varying(50) NOT NULL DEFAULT 'AVAILABLE',
                "slot_option_id" uuid NOT NULL,
                "schedule_id" uuid NOT NULL,
                "is_all_day" boolean NOT NULL DEFAULT false,
                CONSTRAINT "UQ_03b4694c8d295eaea54559da75e" UNIQUE ("slot_option_id", "schedule_id"),
                CONSTRAINT "CHK_7b2e523aec12791662dd52f077" CHECK ("booked_quantity" >= 0),
                CONSTRAINT "CHK_431e3cf45e28c3181a79130625" CHECK ("booked_quantity" <= "quantity"),
                CONSTRAINT "PK_deb9bdb4da95173bea4cf1afc48" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_ea2dc3886296e9a3d3de96820c" ON "experience_custom_slots" ("slot_option_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_bd79a8fcddb62b0345904594ec" ON "experience_custom_slots" ("schedule_id")
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_f387fc5bcaf740d602629c7fe2" ON "experience_custom_slots" ("schedule_id", "start_time")
            WHERE "end_time" IS NULL
                AND "deleted_at" IS NULL
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "IDX_9dadc447d1b718247f427b9874" ON "experience_custom_slots" ("start_time", "end_time", "schedule_id")
            WHERE "deleted_at" IS NULL
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_custom_prices" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "price" numeric(15, 2) NOT NULL DEFAULT '0',
                "name" character varying(50),
                "description" character varying(50),
                "price_option_id" uuid NOT NULL,
                "slot_id" uuid NOT NULL,
                "is_active" boolean NOT NULL DEFAULT true,
                CONSTRAINT "UQ_c579af3b83baf238e8d88cc8228" UNIQUE ("slot_id", "price_option_id"),
                CONSTRAINT "PK_c575a3d129c105c9424adc3e757" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_b79e91ce656aeaf481850509f8" ON "experience_custom_prices" ("price_option_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_bc59c5abd45674bcf7f5e865e0" ON "experience_custom_prices" ("slot_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_price_options" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "name" character varying(50) NOT NULL,
                "description" character varying(50) NOT NULL,
                "price" numeric(15, 2) NOT NULL DEFAULT '0',
                "is_default" boolean NOT NULL DEFAULT false,
                "experience_id" uuid NOT NULL,
                CONSTRAINT "UQ_9dcf68117b4d3ad99877607fd7c" UNIQUE ("name", "experience_id"),
                CONSTRAINT "PK_7452c6840ec150360ae06996d3a" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_23ec6623af32372fde96fd5a72" ON "experience_price_options" ("experience_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_status_history" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "created_by_id" uuid NOT NULL,
                "status" character varying(50) NOT NULL,
                "remarks" character varying(250),
                "experience_id" uuid NOT NULL,
                CONSTRAINT "PK_fdd758b451297a4581f35831a66" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_df32a7223345502735f29a82c4" ON "experience_status_history" ("experience_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "product_booking_schedule" (
                "booking_id" uuid NOT NULL,
                "schedule_id" uuid NOT NULL,
                "booking_price" numeric(15, 2) NOT NULL DEFAULT '0',
                "quantity" smallint NOT NULL DEFAULT '1',
                CONSTRAINT "PK_b365d90a9d6ae003780090a4d4b" PRIMARY KEY ("booking_id", "schedule_id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_a64abb007b0d9065ee203560f9" ON "product_booking_schedule" ("booking_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_f3aefcb7cf87b640f3fe8af33e" ON "product_booking_schedule" ("schedule_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "booking_training_schedule" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "start_date" date NOT NULL,
                "end_date" date NOT NULL,
                "start_time" TIME WITH TIME ZONE,
                "end_time" TIME WITH TIME ZONE,
                "quantity" smallint NOT NULL DEFAULT '1',
                "booking_id" uuid NOT NULL,
                "slot_id" uuid NOT NULL,
                "schedule_id" uuid NOT NULL,
                CONSTRAINT "UQ_cc4ce4dcc97c6aef3900fbc8f49" UNIQUE ("booking_id", "schedule_id", "slot_id"),
                CONSTRAINT "REL_966c044126b06bf5390b9ad995" UNIQUE ("booking_id"),
                CONSTRAINT "PK_be5ada455c04bc3e59f21c7bc98" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_966c044126b06bf5390b9ad995" ON "booking_training_schedule" ("booking_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_845f1e61859051b9a8388663dc" ON "booking_training_schedule" ("slot_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_ad14df2c041204a692ed51f8f1" ON "booking_training_schedule" ("schedule_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "booking_training_option" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "name" character varying(50) NOT NULL,
                "price" numeric(15, 2) NOT NULL DEFAULT '0',
                "quantity" smallint NOT NULL DEFAULT '1',
                "booking_id" uuid NOT NULL,
                "custom_price_id" uuid,
                "price_option_id" uuid NOT NULL,
                CONSTRAINT "UQ_1995cbbe660a5de4101e9b7f142" UNIQUE ("booking_id", "price_option_id"),
                CONSTRAINT "PK_358acb967514cb8cf1f781de067" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_7e3866eb49cf67b4bacb596e3c" ON "booking_training_option" ("booking_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "booking_totals" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "booking_id" uuid NOT NULL,
                "type" character varying(50) NOT NULL,
                "description" character varying(100) NOT NULL,
                "rate" numeric(5, 4),
                "amount" numeric(15, 4) NOT NULL,
                "biller_id" uuid,
                CONSTRAINT "PK_6617edf8241acfa43eaa0471ab4" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_753836b667e1900dcc62c0304e" ON "booking_totals" ("booking_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "booking_refund_policy" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "booking_id" uuid NOT NULL,
                "value" smallint NOT NULL,
                "days" smallint NOT NULL,
                "hours" smallint NOT NULL,
                "order" smallint NOT NULL,
                CONSTRAINT "PK_a03098f3072a94c3a2e852b1122" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_a0334057be4e192050595672b1" ON "booking_refund_policy" ("booking_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "bookings" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "order_id" uuid NOT NULL,
                "payout_id" uuid,
                "invoice_id" uuid,
                "invoice_status" character varying(50) NOT NULL DEFAULT 'PENDING',
                "invoice_process_details" jsonb NOT NULL DEFAULT '{}',
                "user_id" uuid NOT NULL,
                "company_id" uuid,
                "asset_id" uuid,
                "asset_type" character varying(50) NOT NULL,
                "invoice_date" TIMESTAMP WITH TIME ZONE NOT NULL,
                "booking_number" character varying NOT NULL,
                "status" character varying(50) NOT NULL DEFAULT 'PENDING',
                "payment_status" character varying(50),
                "asset_name" character varying(250) NOT NULL,
                "base_path" character varying(200),
                "file_name" character varying(50),
                "email" character varying(150) NOT NULL,
                "country_code" character varying(5) NOT NULL,
                "contact_number" character varying(12) NOT NULL,
                "billing_first_name" character varying(50) NOT NULL,
                "billing_last_name" character varying(50),
                "billing_address1" character varying(200) NOT NULL,
                "billing_address2" character varying(200),
                "billing_city" character varying(50) NOT NULL,
                "billing_state" character varying(50) NOT NULL,
                "billing_country" character varying(50) NOT NULL,
                "billing_postal_code" character varying(20) NOT NULL,
                "is_gift" boolean NOT NULL DEFAULT false,
                "comment" character varying(250),
                "source" character varying(100),
                "total" numeric(15, 2) NOT NULL DEFAULT '0',
                "net_commission" numeric(15, 4) NOT NULL DEFAULT '0',
                "net_pg_fee" numeric(15, 4) NOT NULL DEFAULT '0',
                "refund_remarks" character varying(250),
                "short_description" character varying(500),
                CONSTRAINT "UQ_84168a5f562072cc602bc6ac821" UNIQUE ("booking_number"),
                CONSTRAINT "REL_cb3960d9aecf1d4f6384fc74a6" UNIQUE ("invoice_id"),
                CONSTRAINT "PK_bee6805982cc1e248e94ce94957" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_44607e13eb7d1b0aaf199e5a75" ON "bookings" ("order_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_12899d1ffe863f6193a4e249b6" ON "bookings" ("payout_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_cb3960d9aecf1d4f6384fc74a6" ON "bookings" ("invoice_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_64cd97487c5c42806458ab5520" ON "bookings" ("user_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_72dbd3365e2977161f9dec96b1" ON "bookings" ("company_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_84168a5f562072cc602bc6ac82" ON "bookings" ("booking_number")
        `);
        await queryRunner.query(`
            CREATE TABLE "product_wishlist" (
                "product_id" uuid NOT NULL,
                "user_id" uuid NOT NULL,
                CONSTRAINT "PK_88d4f8517f16451ebae67976795" PRIMARY KEY ("product_id", "user_id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_49b9f34ac2e43a9972123090c3" ON "product_wishlist" ("product_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_4b764abafac0eb9a52cb06d013" ON "product_wishlist" ("user_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "booking_experience_schedule" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "start_date" date NOT NULL,
                "end_date" date NOT NULL,
                "start_time" TIME WITH TIME ZONE,
                "end_time" TIME WITH TIME ZONE,
                "quantity" smallint NOT NULL DEFAULT '1',
                "booking_id" uuid NOT NULL,
                "slot_id" uuid NOT NULL,
                "schedule_id" uuid NOT NULL,
                CONSTRAINT "UQ_c3d4f8d7e181372a6d93cadb73f" UNIQUE ("booking_id", "schedule_id", "slot_id"),
                CONSTRAINT "REL_f13b42f09d4ba948869f76bf6b" UNIQUE ("booking_id"),
                CONSTRAINT "PK_bb9a7780fc1ebaca7f7fc855912" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_f13b42f09d4ba948869f76bf6b" ON "booking_experience_schedule" ("booking_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_a5bd4cd784762ab990fbded695" ON "booking_experience_schedule" ("slot_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_6876babb160196e6016ad1b319" ON "booking_experience_schedule" ("schedule_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "booking_experience_option" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "name" character varying(50) NOT NULL,
                "price" numeric(15, 2) NOT NULL DEFAULT '0',
                "quantity" smallint NOT NULL DEFAULT '1',
                "booking_id" uuid NOT NULL,
                "custom_price_id" uuid,
                "price_option_id" uuid NOT NULL,
                CONSTRAINT "UQ_62bfd27ef1ad61241004030c1a4" UNIQUE ("booking_id", "price_option_id"),
                CONSTRAINT "PK_1b62f0e3a4f4803feb73fe1239b" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_0851d919c5d75881b689724bae" ON "booking_experience_option" ("booking_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "booking_history" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "created_by_id" uuid NOT NULL,
                "booking_id" uuid NOT NULL,
                "status_id" uuid NOT NULL,
                "order_history_id" uuid,
                "remarks" character varying(250),
                "notify" boolean NOT NULL DEFAULT false,
                CONSTRAINT "REL_c681efc3c79b5843a42ef5015f" UNIQUE ("order_history_id"),
                CONSTRAINT "PK_3bca51c9ed1c56768e390bac1aa" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_f08e3c2eb4dfb37ae3acb3c4d5" ON "booking_history" ("booking_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_ed0845452e48aac17fd5c4af9a" ON "booking_history" ("status_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "booking_status" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying(50) NOT NULL,
                CONSTRAINT "UQ_202f8a5f7a4d9e81eb779120fb8" UNIQUE ("name"),
                CONSTRAINT "PK_f3b521fe4729cfad477690ca29d" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "tax_slabs" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "slab" character varying(50) NOT NULL,
                "value" numeric(5, 4) NOT NULL,
                CONSTRAINT "UQ_7608f292c479da1d8035f5e3825" UNIQUE ("slab"),
                CONSTRAINT "PK_9138b80c90b7096dbbd9b43d6aa" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "business_industries" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying(100) NOT NULL,
                "value" character varying(100) NOT NULL,
                CONSTRAINT "UQ_af68e59cd996cae0fdf96b98566" UNIQUE ("name"),
                CONSTRAINT "UQ_c5e5e894434336bb90363549a72" UNIQUE ("value"),
                CONSTRAINT "PK_ed710d7ec1d21fed52d12d07503" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "orders" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "pg_order_id" character varying(50) NOT NULL,
                "status" character varying(50) NOT NULL DEFAULT 'CREATED',
                "expire_at" TIMESTAMP WITH TIME ZONE,
                "sub_total" numeric(15, 2) NOT NULL DEFAULT '0',
                "tax_amount" numeric(15, 4) NOT NULL DEFAULT '0',
                "commission_amount" numeric(15, 4) NOT NULL DEFAULT '0',
                "net_pg_fee" numeric(15, 4) NOT NULL DEFAULT '0',
                "total" numeric(15, 4) NOT NULL DEFAULT '0',
                "payment_method" character varying(50),
                "meta_data" jsonb NOT NULL DEFAULT '{}',
                CONSTRAINT "UQ_3ea442a09c76e35b900ad4008cb" UNIQUE ("pg_order_id"),
                CONSTRAINT "PK_710e2d4957aa5878dfe94e4ac2f" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "order_history" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "created_by_id" uuid NOT NULL,
                "order_id" uuid NOT NULL,
                "pg_payment_id" character varying(50),
                "status" character varying(50) NOT NULL,
                "payment_amount" numeric(15, 4) NOT NULL DEFAULT '0',
                "meta_data" jsonb NOT NULL DEFAULT '{}',
                CONSTRAINT "PK_cc71513680d03ecb01b96655b0c" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_3e8ecdec907bbf6d4cceb3ab2a" ON "order_history" ("order_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "refund_history" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "created_by_id" uuid NOT NULL,
                "refund_id" uuid NOT NULL,
                "status" character varying(50) NOT NULL,
                "meta_data" jsonb NOT NULL DEFAULT '{}',
                CONSTRAINT "PK_3f1e56c5d4e426edc31ade20e9e" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_4c1acbe8ce17d9ef7fabb641c7" ON "refund_history" ("refund_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "refund_request_history" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "created_by_id" uuid NOT NULL,
                "created_by_role" character varying(50) NOT NULL,
                "refund_request_id" uuid NOT NULL,
                "status" character varying(50) NOT NULL,
                "message" character varying(250),
                CONSTRAINT "PK_0a404263536feb9eb61779731a3" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_b56e2ec03b35a7caaaffe10024" ON "refund_request_history" ("refund_request_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "refund_requests" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "booking_id" uuid NOT NULL,
                "request_number" character varying NOT NULL,
                "message" character varying(250),
                "days_after" smallint NOT NULL,
                "status" character varying(50) NOT NULL DEFAULT 'ISSUE_RAISED',
                "is_admin_approved" boolean NOT NULL DEFAULT false,
                "is_vendor_approved" boolean NOT NULL DEFAULT false,
                "percentage_approved" smallint,
                "amount_refunded" numeric(15, 2),
                "closure_date" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "UQ_066a7fa3eb766591653f587d396" UNIQUE ("booking_id"),
                CONSTRAINT "UQ_07d3c43aaba07c27116e1045515" UNIQUE ("request_number"),
                CONSTRAINT "REL_066a7fa3eb766591653f587d39" UNIQUE ("booking_id"),
                CONSTRAINT "PK_00c88ecd40a63abe92a3dc69897" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_066a7fa3eb766591653f587d39" ON "refund_requests" ("booking_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "refund_totals" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "refund_id" uuid NOT NULL,
                "type" character varying(50) NOT NULL,
                "description" character varying(100) NOT NULL,
                "rate" numeric(5, 4),
                "amount" numeric(15, 4) NOT NULL,
                "biller_id" uuid,
                CONSTRAINT "PK_d67f43705c8eb9d2162d1035459" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_7d54baba37f9a3e4a7227180f5" ON "refund_totals" ("refund_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "refunds" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "booking_id" uuid NOT NULL,
                "refund_request_id" uuid,
                "payout_id" uuid,
                "pg_payment_id" character varying(50) NOT NULL,
                "pg_refund_id" character varying(50),
                "refund_number" character varying,
                "refund_percentage" smallint NOT NULL,
                "refund_amount" numeric(15, 2) NOT NULL DEFAULT '0',
                "status" character varying(50) NOT NULL,
                "retry_count" smallint NOT NULL DEFAULT '0',
                "is_auto_approved" boolean NOT NULL DEFAULT false,
                CONSTRAINT "UQ_1cb93ad6729919dcddd8a0b42a9" UNIQUE ("pg_refund_id"),
                CONSTRAINT "UQ_fc141a23aa0c9ec7671d4b7ac15" UNIQUE ("refund_number"),
                CONSTRAINT "PK_5106efb01eeda7e49a78b869738" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_79e695ddb64f5784eb2e001719" ON "refunds" ("booking_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_519a208830066f3f7999b75631" ON "refunds" ("refund_request_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_347052e6fb2a83ced790940ce4" ON "refunds" ("payout_id")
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
                "remarks" character varying(250),
                CONSTRAINT "PK_53b99f9e0e2945e69de1a12b75a" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_dc991d555664682cfe892eea2c" ON "invoice_items" ("invoice_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "invoice_totals" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "invoice_id" uuid NOT NULL,
                "type" character varying(50) NOT NULL,
                "description" character varying(100) NOT NULL,
                "rate" numeric(5, 4),
                "amount" numeric(15, 4) NOT NULL,
                CONSTRAINT "PK_512e1b2627cacf5c5092e965277" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_3f21e4e23c9369110c4f634997" ON "invoice_totals" ("invoice_id")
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
                "mail_status" character varying(50) NOT NULL DEFAULT 'PENDING',
                "mail_error" character varying,
                CONSTRAINT "UQ_d8f8d3788694e1b3f96c42c36fb" UNIQUE ("invoice_number"),
                CONSTRAINT "PK_668cef7c22a427fd822cc1be3ce" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_d8f8d3788694e1b3f96c42c36f" ON "invoices" ("invoice_number")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_42385e42f092f26bd38df54971" ON "invoices" ("company_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "payouts" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "payout_number" character varying NOT NULL,
                "company_id" uuid NOT NULL,
                "invoice_id" uuid NOT NULL,
                "company_bank_account_id" uuid NOT NULL,
                "account_number" character varying(18) NOT NULL,
                "ifsc_code" character varying(20) NOT NULL,
                "payment_remarks" character varying(250),
                "payment_mode" character varying(50),
                "total_amount" numeric(15, 2) NOT NULL DEFAULT '0',
                "tds" numeric(15, 2) NOT NULL DEFAULT '0',
                "status" character varying(50) NOT NULL DEFAULT 'DRAFT',
                CONSTRAINT "UQ_93be216113d6dcbf50fe025af92" UNIQUE ("payout_number"),
                CONSTRAINT "REL_821efd86337a4e1a4208fd4f08" UNIQUE ("invoice_id"),
                CONSTRAINT "PK_76855dc4f0a6c18c72eea302e87" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_93be216113d6dcbf50fe025af9" ON "payouts" ("payout_number")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_539c61007e4ef70fcdd13cf56c" ON "payouts" ("company_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_821efd86337a4e1a4208fd4f08" ON "payouts" ("invoice_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "bank_verifications" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "company_id" uuid NOT NULL,
                "account_number" character varying(18) NOT NULL,
                "ifsc_code" character varying(12) NOT NULL,
                "account_holder_name" character varying(110) NOT NULL,
                "verification_status" character varying NOT NULL,
                "count" integer NOT NULL,
                "meta_data" jsonb NOT NULL DEFAULT '{}',
                CONSTRAINT "PK_d9473f7df0914efeb89319e58bc" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_dd2890ce18a045993bf857d168" ON "bank_verifications" ("company_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "training_waitlist" (
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "training_slot_id" uuid NOT NULL,
                "user_id" uuid NOT NULL,
                "mail_status" character varying(50) NOT NULL DEFAULT 'PENDING',
                "mail_error" character varying,
                "last_waitlist_mail_sent" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "UQ_55eb0c4b3ad74ba033844ac495f" UNIQUE ("training_slot_id", "user_id"),
                CONSTRAINT "PK_55eb0c4b3ad74ba033844ac495f" PRIMARY KEY ("training_slot_id", "user_id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_92376e1f721dfedda6e127237e" ON "training_waitlist" ("training_slot_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_8450d5e4817458476c66995987" ON "training_waitlist" ("user_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "experience_waitlist" (
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "experience_slot_id" uuid NOT NULL,
                "user_id" uuid NOT NULL,
                "mail_status" character varying(50) NOT NULL DEFAULT 'PENDING',
                "mail_error" character varying,
                "last_waitlist_mail_sent" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "UQ_f77f814e301735eecb8372c0c43" UNIQUE ("experience_slot_id", "user_id"),
                CONSTRAINT "PK_f77f814e301735eecb8372c0c43" PRIMARY KEY ("experience_slot_id", "user_id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_572194a98d7ba508a1a7044272" ON "experience_waitlist" ("experience_slot_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_3aba27cc7a5f77e843c12da2b8" ON "experience_waitlist" ("user_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "hero_section_images" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "base_path" character varying(200) NOT NULL,
                "file_name" character varying(50) NOT NULL,
                "public_url" character varying(500) NOT NULL,
                "alt" character varying(100),
                CONSTRAINT "PK_baf9f6921b00162e268b6c59f15" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "hero_sections" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "created_by_id" uuid NOT NULL,
                "updated_by_id" uuid,
                "title" character varying(100) NOT NULL,
                "short_description" character varying(500) NOT NULL,
                "button_text" character varying(50) NOT NULL,
                "button_link" character varying(500) NOT NULL,
                "is_active" boolean NOT NULL DEFAULT false,
                "left_image_id" uuid NOT NULL,
                "right_image_id" uuid NOT NULL,
                CONSTRAINT "REL_ee1fa895220a4a04bb6a3abf84" UNIQUE ("left_image_id"),
                CONSTRAINT "REL_81785e13ad626ca75bdb384722" UNIQUE ("right_image_id"),
                CONSTRAINT "PK_452d119271f3b1d7701c4da9c56" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_ee1fa895220a4a04bb6a3abf84" ON "hero_sections" ("left_image_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_81785e13ad626ca75bdb384722" ON "hero_sections" ("right_image_id")
        `);
        await queryRunner.query(`
            CREATE TABLE "schedular_process" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "process_number" character varying(50) NOT NULL,
                "process_type" character varying(50) NOT NULL,
                "process_status" character varying(50) NOT NULL,
                "process_description" character varying(250) NOT NULL,
                "process_details" jsonb NOT NULL DEFAULT '{}',
                "error" character varying(250),
                "error_details" jsonb NOT NULL DEFAULT '{}',
                CONSTRAINT "UQ_d6b1fac0b6038ac571b23bee3e6" UNIQUE ("process_number"),
                CONSTRAINT "PK_a50799e8373d2ca7d57c0d15fe1" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "phone_verifications" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "country_code" character varying(5) NOT NULL,
                "contact_number" character varying(12) NOT NULL,
                "verification_step" character varying(50) NOT NULL,
                "verification_status" character varying(50) NOT NULL,
                "expire_at" TIMESTAMP WITH TIME ZONE,
                "count" integer NOT NULL DEFAULT '0',
                "meta_data" jsonb NOT NULL DEFAULT '{}',
                CONSTRAINT "PK_11ef2c1c5ed828b9636472db666" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "concierge_requests" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP WITH TIME ZONE,
                "updated_by_id" uuid,
                "request_number" character varying NOT NULL,
                "email" character varying(150) NOT NULL,
                "name" character varying(110) NOT NULL,
                "country_code" character varying(5) NOT NULL,
                "contact_number" character varying(12) NOT NULL,
                "subject" character varying(50) NOT NULL,
                "query" character varying(500) NOT NULL,
                "status" character varying(50) NOT NULL DEFAULT 'CREATED',
                CONSTRAINT "UQ_e1f90ea57b3032cb6c6040bd8da" UNIQUE ("request_number"),
                CONSTRAINT "PK_584a652e7d5d7d9b161f6e16fda" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "concierge_request_history" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "created_by_id" uuid,
                "concierge_request_id" uuid NOT NULL,
                "status" character varying(50) NOT NULL,
                "remarks" character varying(100),
                CONSTRAINT "PK_27bbf4d68743d070cd675bfa151" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_e47583dc59b3ffc4e4246c12a0" ON "concierge_request_history" ("concierge_request_id")
        `);
        await queryRunner.query(`
            ALTER TABLE "company_addresses"
            ADD CONSTRAINT "FK_32376f17662025b5b21c6c35a4f" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "company_addresses"
            ADD CONSTRAINT "FK_bbddb67fac8d15df3bda98a981d" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "company_addresses"
            ADD CONSTRAINT "FK_12b2775ccaf8767e3232378aac2" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "company_verification"
            ADD CONSTRAINT "FK_c4c1d61aa6468554c7920a5d9de" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "companies"
            ADD CONSTRAINT "FK_747580cfe76ebd751cbcd72b181" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "companies"
            ADD CONSTRAINT "FK_39303c6d725941d35191290fc68" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_role_companies"
            ADD CONSTRAINT "FK_6af9b4d4122e41a597ad8d39c07" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_role_companies"
            ADD CONSTRAINT "FK_9ca0b3d3c1dcd9aa78959f7e013" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_role_companies"
            ADD CONSTRAINT "FK_91ce7f02f0a96806b636b4dd403" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_details"
            ADD CONSTRAINT "FK_45716ff38fa629d64cbd0195352" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_details"
            ADD CONSTRAINT "FK_260a5c3193cb0f1dc9c90b2245a" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_details"
            ADD CONSTRAINT "FK_ef1a1915f99bcf7a87049f74494" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "users"
            ADD CONSTRAINT "FK_1bbd34899b8e74ef2a7f3212806" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "users"
            ADD CONSTRAINT "FK_80e310e761f458f272c20ea6add" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_rating_stats"
            ADD CONSTRAINT "FK_335e21c004f112a4d47038c771e" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_rating_stats"
            ADD CONSTRAINT "FK_9e768a6aa98e050ab4edc06a93a" FOREIGN KEY ("rating_attribute_id") REFERENCES "user_rating_attributes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_rating_attributes"
            ADD CONSTRAINT "FK_8c7b0756f8b705c84e0ea6a8365" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_rating_attributes"
            ADD CONSTRAINT "FK_63031d8e37b91b7e14a7aca46ad" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_review_ratings"
            ADD CONSTRAINT "FK_06904389ee393c1e3fe56e27097" FOREIGN KEY ("review_id") REFERENCES "user_reviews"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_review_ratings"
            ADD CONSTRAINT "FK_6e1ce7bdd205f592f4891a1d6bd" FOREIGN KEY ("rating_attribute_id") REFERENCES "user_rating_attributes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_reviews"
            ADD CONSTRAINT "FK_b0ab7ec6d1da6a2b5dce6fbb2ec" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_reviews"
            ADD CONSTRAINT "FK_536d4afd73c6245e467dd5a7d1b" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_reviews"
            ADD CONSTRAINT "FK_45b284f6ff4be100a25480f154a" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_reviews"
            ADD CONSTRAINT "FK_743cfee6046bb53196a1c61929c" FOREIGN KEY ("vendor_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_reviews"
            ADD CONSTRAINT "FK_88d08ddf84bcc888df96f35f704" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_addresses"
            ADD CONSTRAINT "FK_989d4d2a7148a2315a69135337a" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_addresses"
            ADD CONSTRAINT "FK_89c600514959bb34129d904d37a" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_addresses"
            ADD CONSTRAINT "FK_7a5100ce0548ef27a6f1533a5ce" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "user_verification"
            ADD CONSTRAINT "FK_3d40c1993bffba775f0ffad0cae" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "category_images"
            ADD CONSTRAINT "FK_9d8a7157f65312afb19476fd035" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "category_images"
            ADD CONSTRAINT "FK_888927eecc4c95cd28117388661" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "category_images"
            ADD CONSTRAINT "FK_59ed1b18d3a243accc6d0003ac4" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "categories"
            ADD CONSTRAINT "FK_acec5b500772f0e638240f70874" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "categories"
            ADD CONSTRAINT "FK_efb894e9c89aca38fc7f1c0287a" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_images"
            ADD CONSTRAINT "FK_ccf049415360d2cea19b287747f" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_images"
            ADD CONSTRAINT "FK_6ce378e0ca0fc25eb2f09a36cfe" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_images"
            ADD CONSTRAINT "FK_4f166bb8c2bfcef2498d97b4068" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_info_sections"
            ADD CONSTRAINT "FK_45e8664d077043fa768fb397d50" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_info_sections"
            ADD CONSTRAINT "FK_5b20ff7d8c7ca4d358838cfcf03" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_info_sections"
            ADD CONSTRAINT "FK_ce7248d5d38f0333de958f6409a" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_docs"
            ADD CONSTRAINT "FK_ce5e711e363c5c895569cf139aa" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_docs"
            ADD CONSTRAINT "FK_e625852bef1e49773aa0463660e" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_docs"
            ADD CONSTRAINT "FK_7baeff00cd78794529240228239" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_rating_stats"
            ADD CONSTRAINT "FK_3b7d4f4ba31397c662bb1edb7a7" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_rating_stats"
            ADD CONSTRAINT "FK_df81139d2bacff3ced103d6e195" FOREIGN KEY ("rating_attribute_id") REFERENCES "product_rating_attributes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_rating_attributes"
            ADD CONSTRAINT "FK_1c01fab24ab5b7a80e866c3d31d" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_rating_attributes"
            ADD CONSTRAINT "FK_fb3e31011f15afdc8d31478f2b4" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_review_ratings"
            ADD CONSTRAINT "FK_01f61f98881c93a9e9de23ffcbc" FOREIGN KEY ("review_id") REFERENCES "product_reviews"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_review_ratings"
            ADD CONSTRAINT "FK_ee240e849052977f3b62b62ee9d" FOREIGN KEY ("rating_attribute_id") REFERENCES "product_rating_attributes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_reviews"
            ADD CONSTRAINT "FK_c628a75e6eebd93592235c9a6b2" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_reviews"
            ADD CONSTRAINT "FK_28db0fbfdf20e5cd77bc324260e" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_reviews"
            ADD CONSTRAINT "FK_8306941b81cb5be7d521bdc0834" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_reviews"
            ADD CONSTRAINT "FK_1d3fbb451c2b63d0a763f3ff5b1" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_reviews"
            ADD CONSTRAINT "FK_26354d574280cc5b56f3a2d19ae" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_reviews"
            ADD CONSTRAINT "FK_82d6cbfb203868fc18417d238d0" FOREIGN KEY ("parent_review_id") REFERENCES "product_reviews"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_price_options"
            ADD CONSTRAINT "FK_78bce53c029a4dfd3128197bb9e" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_price_options"
            ADD CONSTRAINT "FK_c1e690ecbbe58de680596e381ee" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_price_options"
            ADD CONSTRAINT "FK_6d30d1b37c234ba19bf8a58eace" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_custom_prices"
            ADD CONSTRAINT "FK_d7d0475f49cf53c0398ff51c694" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_custom_prices"
            ADD CONSTRAINT "FK_c8a09089ed0ea23628f57b1f154" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_custom_prices"
            ADD CONSTRAINT "FK_3c4f64b0efb6b9c24881d5e9d7a" FOREIGN KEY ("price_option_id") REFERENCES "product_price_options"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_custom_prices"
            ADD CONSTRAINT "FK_ade1363fca4505ad29e2e23755b" FOREIGN KEY ("schedule_id") REFERENCES "product_schedule"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_schedule"
            ADD CONSTRAINT "FK_273157c07e2a92310b4a13b9947" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_schedule"
            ADD CONSTRAINT "FK_560e979d035a4e05e4f568167b4" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_schedule"
            ADD CONSTRAINT "FK_0a9812942542b75d849d915e716" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_referrals"
            ADD CONSTRAINT "FK_53de1019d64a737d392cc647b68" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_referrals"
            ADD CONSTRAINT "FK_b29f37e6354ea4eec7745588836" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_referrals"
            ADD CONSTRAINT "FK_c09a95bffa6559e7db1e9548cf5" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_referrals"
            ADD CONSTRAINT "FK_27d166edd89dc5f86eaff75ce5f" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_refund_policy"
            ADD CONSTRAINT "FK_04867ac1d48af9c4e72ae1c967e" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_refund_policy"
            ADD CONSTRAINT "FK_674605afa363bcb5da86a768ee2" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_refund_policy"
            ADD CONSTRAINT "FK_730d0e87f5481ceb3cbb7b00a42" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "products"
            ADD CONSTRAINT "FK_6dc43b3c8cbde659f3cf9765198" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "products"
            ADD CONSTRAINT "FK_473eb9b26cb37ea01e58ee6bbe7" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "products"
            ADD CONSTRAINT "FK_b417f1726f6ccafb18730adffb0" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "products"
            ADD CONSTRAINT "FK_9a5f6868c96e0069e699f33e124" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "products"
            ADD CONSTRAINT "FK_9fd67354030ca2c7974830f7a2e" FOREIGN KEY ("tax_slab_id") REFERENCES "tax_slabs"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_service_locations"
            ADD CONSTRAINT "FK_edc39bbee91705bb35b45d3dbcb" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_service_locations"
            ADD CONSTRAINT "FK_0803a02a8bf9997c8a5192da744" FOREIGN KEY ("service_location_id") REFERENCES "service_locations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "service_locations"
            ADD CONSTRAINT "FK_8dbb7945863f9ac98e9b7c94c80" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "service_locations"
            ADD CONSTRAINT "FK_43db8c27b349a8d1ed1a9f3b7c6" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "company_contacts"
            ADD CONSTRAINT "FK_71b4adc5d542c626f650d9d81e6" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "company_contacts"
            ADD CONSTRAINT "FK_8645032c8018384043db752c32c" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "company_contacts"
            ADD CONSTRAINT "FK_50edce2ca98cee788f870831da7" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "company_bank_accounts"
            ADD CONSTRAINT "FK_ebe8fda736220384d70fa5c2ecc" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "company_bank_accounts"
            ADD CONSTRAINT "FK_afcd5c449c96f3fff5cd5071c85" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "company_bank_accounts"
            ADD CONSTRAINT "FK_7e565bb04022376bf27ad10fc05" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "certificates"
            ADD CONSTRAINT "FK_1ba0319dd7fcb40bb2ac4a28778" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "certificates"
            ADD CONSTRAINT "FK_e2ddf1c6945d78c7acb65019821" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "certificates"
            ADD CONSTRAINT "FK_88f90b1b9c635c14271e509cec0" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "certificates"
            ADD CONSTRAINT "FK_529786c23a097d1983bda57022a" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_images"
            ADD CONSTRAINT "FK_8a7d71c2aa34327c6cf1bb9ef29" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_images"
            ADD CONSTRAINT "FK_ae314ad0ffcaee9c822a9f54432" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_images"
            ADD CONSTRAINT "FK_e9f0a2a3ffeb5de8e5fb0e9a8ae" FOREIGN KEY ("training_id") REFERENCES "trainings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_info_sections"
            ADD CONSTRAINT "FK_c6a944fb10a2c149df0284e6c2a" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_info_sections"
            ADD CONSTRAINT "FK_5734b121b29d8fc9bbf99d876f3" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_info_sections"
            ADD CONSTRAINT "FK_ffe3369bece3a480d37ee669056" FOREIGN KEY ("training_id") REFERENCES "trainings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_docs"
            ADD CONSTRAINT "FK_10b75133fd023f2b75ed8e59a50" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_docs"
            ADD CONSTRAINT "FK_703096d58b9774f73e457e7e96b" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_docs"
            ADD CONSTRAINT "FK_85f8a98ff8db1eabd8bde601411" FOREIGN KEY ("training_id") REFERENCES "trainings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_locations"
            ADD CONSTRAINT "FK_44f3377747a131cd588ceceaa14" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_locations"
            ADD CONSTRAINT "FK_aeb5954f8e27f1c622e80673ac8" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_locations"
            ADD CONSTRAINT "FK_e0e3cec799945105ab4d302fb0a" FOREIGN KEY ("training_id") REFERENCES "trainings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_rating_stats"
            ADD CONSTRAINT "FK_c38d1cb347867330b2aaf026200" FOREIGN KEY ("training_id") REFERENCES "trainings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_rating_stats"
            ADD CONSTRAINT "FK_add1beaeb87876d7a11c0a13f62" FOREIGN KEY ("rating_attribute_id") REFERENCES "training_rating_attributes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_rating_attributes"
            ADD CONSTRAINT "FK_0d41cd16a298d9b528a232a2765" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_rating_attributes"
            ADD CONSTRAINT "FK_f68fd6ce63db52e369ed8b5fb52" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_review_ratings"
            ADD CONSTRAINT "FK_9e0c9381b275a24e55c421bc287" FOREIGN KEY ("review_id") REFERENCES "training_reviews"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_review_ratings"
            ADD CONSTRAINT "FK_65315550442542a1385ff61a3e9" FOREIGN KEY ("rating_attribute_id") REFERENCES "training_rating_attributes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_reviews"
            ADD CONSTRAINT "FK_2dbb7fe5aea68e2bb1c5af4fd7b" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_reviews"
            ADD CONSTRAINT "FK_523d69c98632b4d10114f7ec45c" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_reviews"
            ADD CONSTRAINT "FK_50852e62196afc5ed8f77c436de" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_reviews"
            ADD CONSTRAINT "FK_aad9d84d980a9d126e4b6a65645" FOREIGN KEY ("training_id") REFERENCES "trainings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_reviews"
            ADD CONSTRAINT "FK_0f811822559fb32403d0f6f9892" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_reviews"
            ADD CONSTRAINT "FK_756fdaa6a25fe53d1452a6bd421" FOREIGN KEY ("parent_review_id") REFERENCES "training_reviews"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_referrals"
            ADD CONSTRAINT "FK_8dbf03c03d396db96ccf8708734" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_referrals"
            ADD CONSTRAINT "FK_3842575eba66c7f42ba7a6f2d60" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_referrals"
            ADD CONSTRAINT "FK_ad51ec2634da97d82a7bb75041c" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_referrals"
            ADD CONSTRAINT "FK_9cefe12fa823edf1121b4b5a4a3" FOREIGN KEY ("training_id") REFERENCES "trainings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_refund_policy"
            ADD CONSTRAINT "FK_f6530e22c20910e3f81419c2a86" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_refund_policy"
            ADD CONSTRAINT "FK_8c60ad7883f033d0ee520a7d852" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_refund_policy"
            ADD CONSTRAINT "FK_b0b27f671ca9018f1f2a34b6f84" FOREIGN KEY ("training_id") REFERENCES "trainings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "trainings"
            ADD CONSTRAINT "FK_c718b65c0de39e09e7c8a5b75bc" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "trainings"
            ADD CONSTRAINT "FK_87acef3895839ddb65c2b13c436" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "trainings"
            ADD CONSTRAINT "FK_15b5414d7db4683f1654b3ff0a7" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "trainings"
            ADD CONSTRAINT "FK_6ec01ab63c4b9dd52ba6f22c37b" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "trainings"
            ADD CONSTRAINT "FK_d2765e08b91c4829aef71fccf67" FOREIGN KEY ("tax_slab_id") REFERENCES "tax_slabs"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_certificate_options"
            ADD CONSTRAINT "FK_d3858ecb66aa93df7a295f04552" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_certificate_options"
            ADD CONSTRAINT "FK_0f45c08611df0cc78f502d40d6e" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_certificate_options"
            ADD CONSTRAINT "FK_6625b28eccde3b23f0af6fdd53f" FOREIGN KEY ("training_id") REFERENCES "trainings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_certificate_options"
            ADD CONSTRAINT "FK_47c55817070600a114558239749" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_certificate_options"
            ADD CONSTRAINT "FK_6eb4a705e4724eecc9855d2718c" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_certificate_options"
            ADD CONSTRAINT "FK_9e93d1e4246632fb33fe00f59bb" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "vendor_requests"
            ADD CONSTRAINT "FK_528c04a4379107f5a96b3d2f193" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "vendor_requests"
            ADD CONSTRAINT "FK_14a3f07ce47b9e4f0ecc23ac552" FOREIGN KEY ("vendor_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "referral_history"
            ADD CONSTRAINT "FK_cb6e74325c3fbc566ac4e3ddb42" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "support_requests"
            ADD CONSTRAINT "FK_cc35b4096584fbc523e25eb7d7b" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "faq_categories"
            ADD CONSTRAINT "FK_c1face6ff03d82bc7f0b3e42532" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "faq_categories"
            ADD CONSTRAINT "FK_0fd6161ada22a3caca043756fd0" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "faq"
            ADD CONSTRAINT "FK_e875a50c9da4d83c7450283cf92" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "faq"
            ADD CONSTRAINT "FK_b4a61e42335c373e6a4ead4b911" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "faq"
            ADD CONSTRAINT "FK_3f3f88890b5286bf53f9e3fb6b8" FOREIGN KEY ("category_id") REFERENCES "faq_categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_wishlist"
            ADD CONSTRAINT "FK_d7cf35dd78a6e3e676d97e14084" FOREIGN KEY ("training_id") REFERENCES "trainings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_wishlist"
            ADD CONSTRAINT "FK_500c195b88668685af5e510e8a4" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_price_options"
            ADD CONSTRAINT "FK_84ef5ab5de7bcbc16aae119bc4b" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_price_options"
            ADD CONSTRAINT "FK_3c206b6f04169d56880a1ca452e" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_price_options"
            ADD CONSTRAINT "FK_29b712a84a366034475d5a4cad8" FOREIGN KEY ("training_id") REFERENCES "trainings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_slot_options"
            ADD CONSTRAINT "FK_264bf17d89aa50df442635f36a1" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_slot_options"
            ADD CONSTRAINT "FK_383e9f8d47e9689a93a07790390" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_slot_options"
            ADD CONSTRAINT "FK_cc9caffd6ccdb058796a62c3849" FOREIGN KEY ("training_id") REFERENCES "trainings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_prices"
            ADD CONSTRAINT "FK_86412b8fece2dd87431a75626b1" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_prices"
            ADD CONSTRAINT "FK_1d15a036118965798634d96edaa" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_prices"
            ADD CONSTRAINT "FK_3609a6a748913b81d1eaa941bdf" FOREIGN KEY ("price_option_id") REFERENCES "training_price_options"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_prices"
            ADD CONSTRAINT "FK_5261491ef57ffb992ef027d742e" FOREIGN KEY ("slot_id") REFERENCES "training_custom_slots"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ADD CONSTRAINT "FK_97c6602e9c45ca7d513f42c0d4d" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ADD CONSTRAINT "FK_a09347146d6937610ffc42ab716" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ADD CONSTRAINT "FK_6bdc6cacb2d8b3de9668283b577" FOREIGN KEY ("slot_option_id") REFERENCES "training_slot_options"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots"
            ADD CONSTRAINT "FK_7e2cf86409f802186bb53f3ed29" FOREIGN KEY ("schedule_id") REFERENCES "training_schedule"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_schedule"
            ADD CONSTRAINT "FK_ad5faa2a95b9a545416d8c7cb55" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_schedule"
            ADD CONSTRAINT "FK_9c065cfa6155359071da0bb7a3b" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_schedule"
            ADD CONSTRAINT "FK_af8a3d82c98963b6a4f392c27af" FOREIGN KEY ("training_id") REFERENCES "trainings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_status_history"
            ADD CONSTRAINT "FK_995c0cd4212919e817fffcdf0c1" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_status_history"
            ADD CONSTRAINT "FK_15d8bd82c0632a5321c5e6d2b12" FOREIGN KEY ("training_id") REFERENCES "trainings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_images"
            ADD CONSTRAINT "FK_dc79a352a43fac4d9815d034a61" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_images"
            ADD CONSTRAINT "FK_69c3e8d447e84f266153c6d53d8" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_images"
            ADD CONSTRAINT "FK_d66b47af0e0436237b421bea8cb" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_info_sections"
            ADD CONSTRAINT "FK_1a2bbdb6582b1cb497aa4c57eef" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_info_sections"
            ADD CONSTRAINT "FK_094a246cfed170130ff42962c02" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_info_sections"
            ADD CONSTRAINT "FK_9936434bd1993f782b74f20f0b6" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_docs"
            ADD CONSTRAINT "FK_c217e4635aaf3bb6f31de85174c" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_docs"
            ADD CONSTRAINT "FK_52d90691c73601bd48ae549eab9" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_docs"
            ADD CONSTRAINT "FK_d8fc05da50c6d18a96ab1e661b6" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_locations"
            ADD CONSTRAINT "FK_8ac7d3056993e0fa93690fef2f7" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_locations"
            ADD CONSTRAINT "FK_b8dd2dac245b85373d2f7c66993" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_locations"
            ADD CONSTRAINT "FK_2c914491799d897fc0bbe8b79d5" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_rating_stats"
            ADD CONSTRAINT "FK_7e57124c00faaffbea7a79cab4d" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_rating_stats"
            ADD CONSTRAINT "FK_62d4b03152dbd9a534096b31e24" FOREIGN KEY ("rating_attribute_id") REFERENCES "experience_rating_attributes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_rating_attributes"
            ADD CONSTRAINT "FK_2e4c87869a5bc55e3daa73eee86" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_rating_attributes"
            ADD CONSTRAINT "FK_563c8f1d0683a6d0c496265108a" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_review_ratings"
            ADD CONSTRAINT "FK_163ba37666b79d3581d3bb6ad83" FOREIGN KEY ("review_id") REFERENCES "experience_reviews"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_review_ratings"
            ADD CONSTRAINT "FK_fae0de5f8a13ee7a1ace1f49c07" FOREIGN KEY ("rating_attribute_id") REFERENCES "experience_rating_attributes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_reviews"
            ADD CONSTRAINT "FK_9716c1188c2a1fae4e78bde5e0a" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_reviews"
            ADD CONSTRAINT "FK_492265de6f87587ddac83894435" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_reviews"
            ADD CONSTRAINT "FK_b9e579d99397dc29b4d02929baf" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_reviews"
            ADD CONSTRAINT "FK_a0d1d4b508a9e895475ed167599" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_reviews"
            ADD CONSTRAINT "FK_815055590821a895d1e6c38e51d" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_reviews"
            ADD CONSTRAINT "FK_2c48047279b6bfaebd39597cfc9" FOREIGN KEY ("parent_review_id") REFERENCES "experience_reviews"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_referrals"
            ADD CONSTRAINT "FK_72fc4955bdebcd6059ecf879fe3" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_referrals"
            ADD CONSTRAINT "FK_e32950534693c8d8527376da76f" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_referrals"
            ADD CONSTRAINT "FK_8365a12027251391a37e8e12ab3" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_referrals"
            ADD CONSTRAINT "FK_54da660fa88e41ed37cf25f0818" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_refund_policy"
            ADD CONSTRAINT "FK_7a27d89bab76236beb3dde773a5" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_refund_policy"
            ADD CONSTRAINT "FK_a93ad65b9fdcda2a5e4902c05f9" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_refund_policy"
            ADD CONSTRAINT "FK_256d5e4c594294acb556447ae04" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experiences"
            ADD CONSTRAINT "FK_468225a632c587b3b31ff27568c" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experiences"
            ADD CONSTRAINT "FK_a5f321cea71688bba806d79cb5f" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experiences"
            ADD CONSTRAINT "FK_2eaa2548147ed186b5250eff003" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experiences"
            ADD CONSTRAINT "FK_13109601470eeaa7549a00d5371" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experiences"
            ADD CONSTRAINT "FK_980351c1f5e6662eccd8ff19ed9" FOREIGN KEY ("tax_slab_id") REFERENCES "tax_slabs"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_wishlist"
            ADD CONSTRAINT "FK_79f16169085411340c6c072be88" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_wishlist"
            ADD CONSTRAINT "FK_ff4b38cc97f906f4c80af7d9b65" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_slot_options"
            ADD CONSTRAINT "FK_311b2990d625f563cabd269de4f" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_slot_options"
            ADD CONSTRAINT "FK_510c5ceb5038b3363f440202371" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_slot_options"
            ADD CONSTRAINT "FK_7e664ef4634c25c6e5a6a2faad8" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_schedule"
            ADD CONSTRAINT "FK_8011247182f23a8a2fbdcd40ff3" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_schedule"
            ADD CONSTRAINT "FK_5b75af657c98d39441b6ce90359" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_schedule"
            ADD CONSTRAINT "FK_82e1f2f063c333ca60e8755fb5d" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ADD CONSTRAINT "FK_0ca026818eada5e4de974b79a6a" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ADD CONSTRAINT "FK_e36caff18cacb3ce8c47197483a" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ADD CONSTRAINT "FK_ea2dc3886296e9a3d3de96820c9" FOREIGN KEY ("slot_option_id") REFERENCES "experience_slot_options"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots"
            ADD CONSTRAINT "FK_bd79a8fcddb62b0345904594ec6" FOREIGN KEY ("schedule_id") REFERENCES "experience_schedule"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_prices"
            ADD CONSTRAINT "FK_305723f9ff63e2e2c9ee8a2a621" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_prices"
            ADD CONSTRAINT "FK_24016dc5b8a711bd6c74e135bd6" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_prices"
            ADD CONSTRAINT "FK_b79e91ce656aeaf481850509f87" FOREIGN KEY ("price_option_id") REFERENCES "experience_price_options"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_prices"
            ADD CONSTRAINT "FK_bc59c5abd45674bcf7f5e865e0e" FOREIGN KEY ("slot_id") REFERENCES "experience_custom_slots"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_price_options"
            ADD CONSTRAINT "FK_937dd3de5e8cbe8c4851aa9c767" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_price_options"
            ADD CONSTRAINT "FK_9d1f9d5587a914383c659466d2e" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_price_options"
            ADD CONSTRAINT "FK_23ec6623af32372fde96fd5a729" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_status_history"
            ADD CONSTRAINT "FK_d4829c0a136a5c251fc9c605d08" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_status_history"
            ADD CONSTRAINT "FK_df32a7223345502735f29a82c40" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_booking_schedule"
            ADD CONSTRAINT "FK_a64abb007b0d9065ee203560f9b" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_booking_schedule"
            ADD CONSTRAINT "FK_f3aefcb7cf87b640f3fe8af33e1" FOREIGN KEY ("schedule_id") REFERENCES "product_schedule"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule"
            ADD CONSTRAINT "FK_966c044126b06bf5390b9ad995f" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule"
            ADD CONSTRAINT "FK_845f1e61859051b9a8388663dc5" FOREIGN KEY ("slot_id") REFERENCES "training_custom_slots"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule"
            ADD CONSTRAINT "FK_ad14df2c041204a692ed51f8f19" FOREIGN KEY ("schedule_id") REFERENCES "training_schedule"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_option"
            ADD CONSTRAINT "FK_7e3866eb49cf67b4bacb596e3c7" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_option"
            ADD CONSTRAINT "FK_e02e0920464fbca3f539824d1a1" FOREIGN KEY ("custom_price_id") REFERENCES "training_custom_prices"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_option"
            ADD CONSTRAINT "FK_d14f3046d250b4e56cced39c76a" FOREIGN KEY ("price_option_id") REFERENCES "training_price_options"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_totals"
            ADD CONSTRAINT "FK_753836b667e1900dcc62c0304e8" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_refund_policy"
            ADD CONSTRAINT "FK_a0334057be4e192050595672b1f" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_2ab7f927262f1f56d6f45bca107" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_f9f097c8fe4c528919588a10fc9" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_44607e13eb7d1b0aaf199e5a75d" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_12899d1ffe863f6193a4e249b6f" FOREIGN KEY ("payout_id") REFERENCES "payouts"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_cb3960d9aecf1d4f6384fc74a65" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_64cd97487c5c42806458ab5520c" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings"
            ADD CONSTRAINT "FK_72dbd3365e2977161f9dec96b1a" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_wishlist"
            ADD CONSTRAINT "FK_49b9f34ac2e43a9972123090c36" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "product_wishlist"
            ADD CONSTRAINT "FK_4b764abafac0eb9a52cb06d0131" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule"
            ADD CONSTRAINT "FK_f13b42f09d4ba948869f76bf6b6" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule"
            ADD CONSTRAINT "FK_a5bd4cd784762ab990fbded695b" FOREIGN KEY ("slot_id") REFERENCES "experience_custom_slots"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule"
            ADD CONSTRAINT "FK_6876babb160196e6016ad1b3194" FOREIGN KEY ("schedule_id") REFERENCES "experience_schedule"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_option"
            ADD CONSTRAINT "FK_0851d919c5d75881b689724bae1" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_option"
            ADD CONSTRAINT "FK_f8134f5f46dc574345ba1dd21b6" FOREIGN KEY ("custom_price_id") REFERENCES "experience_custom_prices"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_option"
            ADD CONSTRAINT "FK_50e0dc5c17db198df3cc3f44977" FOREIGN KEY ("price_option_id") REFERENCES "experience_price_options"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_history"
            ADD CONSTRAINT "FK_e275c25e9623ba497544cce3e7c" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_history"
            ADD CONSTRAINT "FK_f08e3c2eb4dfb37ae3acb3c4d53" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_history"
            ADD CONSTRAINT "FK_ed0845452e48aac17fd5c4af9ae" FOREIGN KEY ("status_id") REFERENCES "booking_status"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_history"
            ADD CONSTRAINT "FK_c681efc3c79b5843a42ef5015f7" FOREIGN KEY ("order_history_id") REFERENCES "order_history"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "order_history"
            ADD CONSTRAINT "FK_066a95bf8e262b1c4436a10b496" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "order_history"
            ADD CONSTRAINT "FK_3e8ecdec907bbf6d4cceb3ab2a4" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "refund_history"
            ADD CONSTRAINT "FK_b3e599d53ad2db8152c75f5d12b" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "refund_history"
            ADD CONSTRAINT "FK_4c1acbe8ce17d9ef7fabb641c70" FOREIGN KEY ("refund_id") REFERENCES "refunds"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "refund_request_history"
            ADD CONSTRAINT "FK_31252e10c49df52d447aae565b0" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "refund_request_history"
            ADD CONSTRAINT "FK_b56e2ec03b35a7caaaffe10024c" FOREIGN KEY ("refund_request_id") REFERENCES "refund_requests"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "refund_requests"
            ADD CONSTRAINT "FK_7aa4506909ab6ac0aa2cf36597b" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "refund_requests"
            ADD CONSTRAINT "FK_0b2d567601e8b2233bbd324d2e3" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "refund_requests"
            ADD CONSTRAINT "FK_066a7fa3eb766591653f587d396" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "refund_totals"
            ADD CONSTRAINT "FK_7d54baba37f9a3e4a7227180f5a" FOREIGN KEY ("refund_id") REFERENCES "refunds"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "refunds"
            ADD CONSTRAINT "FK_dec404f669cb40230fa3a4ef84d" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "refunds"
            ADD CONSTRAINT "FK_f684e9e99778c65c21c32975d79" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "refunds"
            ADD CONSTRAINT "FK_79e695ddb64f5784eb2e001719d" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "refunds"
            ADD CONSTRAINT "FK_519a208830066f3f7999b756310" FOREIGN KEY ("refund_request_id") REFERENCES "refund_requests"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "refunds"
            ADD CONSTRAINT "FK_347052e6fb2a83ced790940ce49" FOREIGN KEY ("payout_id") REFERENCES "payouts"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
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
            ALTER TABLE "invoice_totals"
            ADD CONSTRAINT "FK_3f21e4e23c9369110c4f6349974" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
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
            ADD CONSTRAINT "FK_349d5509dfdbb84b970f87fe003" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "payouts"
            ADD CONSTRAINT "FK_f3b50bc37ab959d99142d65236f" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "payouts"
            ADD CONSTRAINT "FK_539c61007e4ef70fcdd13cf56c3" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "payouts"
            ADD CONSTRAINT "FK_821efd86337a4e1a4208fd4f081" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "payouts"
            ADD CONSTRAINT "FK_e3e86deec1dbff57057814c1d0d" FOREIGN KEY ("company_bank_account_id") REFERENCES "company_bank_accounts"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "bank_verifications"
            ADD CONSTRAINT "FK_ef9449534fb56314f7a0305ec99" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "bank_verifications"
            ADD CONSTRAINT "FK_76d5d39a1d46a81cd25f76688e7" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "bank_verifications"
            ADD CONSTRAINT "FK_dd2890ce18a045993bf857d1689" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_waitlist"
            ADD CONSTRAINT "FK_92376e1f721dfedda6e127237ee" FOREIGN KEY ("training_slot_id") REFERENCES "training_custom_slots"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "training_waitlist"
            ADD CONSTRAINT "FK_8450d5e4817458476c66995987c" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_waitlist"
            ADD CONSTRAINT "FK_572194a98d7ba508a1a7044272f" FOREIGN KEY ("experience_slot_id") REFERENCES "experience_custom_slots"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_waitlist"
            ADD CONSTRAINT "FK_3aba27cc7a5f77e843c12da2b82" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "hero_section_images"
            ADD CONSTRAINT "FK_d3cb9a596ef6a1c5e4703e0e158" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "hero_section_images"
            ADD CONSTRAINT "FK_c2ba6a42893eb41fd2bcb3d9eca" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "hero_sections"
            ADD CONSTRAINT "FK_6bd3a68980a91631368eff39628" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "hero_sections"
            ADD CONSTRAINT "FK_0b049a50d19a4ccea1dcea04b47" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "hero_sections"
            ADD CONSTRAINT "FK_ee1fa895220a4a04bb6a3abf84d" FOREIGN KEY ("left_image_id") REFERENCES "hero_section_images"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "hero_sections"
            ADD CONSTRAINT "FK_81785e13ad626ca75bdb3847226" FOREIGN KEY ("right_image_id") REFERENCES "hero_section_images"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "concierge_requests"
            ADD CONSTRAINT "FK_50cb0558d797ec6a8e0fafcfe0e" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "concierge_request_history"
            ADD CONSTRAINT "FK_7eb6d2f3ee497da1a73b6bbc78d" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "concierge_request_history"
            ADD CONSTRAINT "FK_e47583dc59b3ffc4e4246c12a04" FOREIGN KEY ("concierge_request_id") REFERENCES "concierge_requests"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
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
        `, ["public","VIEW","user_wishlist_view","SELECT\n    \"product_wishlist\".\"user_id\" AS \"user_id\",\n    \"product_wishlist\".\"product_id\" AS \"asset_id\",\n    'product' AS \"asset_type\",\n    \"product\".\"name\" AS \"name\",\n    \"product\".\"slug\" AS \"slug\",\n    \"product\".\"short_description\" AS \"short_description\",\n    \"product\".\"display_priority\" AS \"display_priority\",\n    \"product\".\"category_id\" AS \"category_id\",\n    \"product\".\"company_id\" AS \"company_id\",\n    \"product\".\"tags\" AS \"tags\",\n    \"product\".\"base_price\" AS \"booking_price\",\n    \"product\".\"date_range\" AS \"date_range\",\n    \"product\".\"quantity\" AS \"quantity\",\n    \"product\".\"ratings_count\" AS \"ratings_count\",\n    \"product\".\"avg_rating\" AS \"avg_rating\",\n    \"category\".\"name\" AS \"category_name\",\n    \"category\".\"slug\" AS \"category_slug\",\n    \"company\".\"name\" AS \"company_name\",\n    \"company\".\"logo\" AS \"company_logo\",\n    \"company\".\"slug\" AS \"company_slug\",\n    (\n        SELECT \"product_image\".\"public_url\"\n        FROM \"product_images\" \"product_image\"\n        WHERE \"product\".\"id\" = \"product_image\".\"product_id\"\n        AND \"product_image\".\"is_primary\" = true\n        LIMIT 1\n    ) AS \"primary_image_public_url\",\n    NULL AS \"primary_location\"\nFROM\n    \"product_wishlist\" \"product_wishlist\"\nLEFT JOIN\n    \"products\" \"product\"\n    ON \"product_wishlist\".\"product_id\" = \"product\".\"id\" \nLEFT JOIN\n    \"categories\" \"category\"\n    ON \"product\".\"category_id\" = \"category\".\"id\"\nLEFT JOIN\n    \"companies\" \"company\"\n    ON \"product\".\"company_id\" = \"company\".\"id\"\nWHERE \"product\".\"status\" = 'PUBLISHED'\n\nUNION\n\nSELECT\n    \"experience_wishlist\".\"user_id\" AS \"user_id\",\n    \"experience_wishlist\".\"experience_id\" AS \"asset_id\",\n    'experience' AS \"asset_type\",\n    \"experience\".\"name\" AS \"name\",\n    \"experience\".\"slug\" AS \"slug\",\n    \"experience\".\"short_description\" AS \"short_description\",\n    \"experience\".\"display_priority\" AS \"display_priority\",\n    \"experience\".\"category_id\" AS \"category_id\",\n    \"experience\".\"company_id\" AS \"company_id\",\n    \"experience\".\"tags\" AS \"tags\",\n    \"experience\".\"booking_price\" AS \"booking_price\",\n    \"experience\".\"date_range\" AS \"date_range\",\n    \"experience\".\"quantity\" AS \"quantity\",\n    \"experience\".\"ratings_count\" AS \"ratings_count\",\n    \"experience\".\"avg_rating\" AS \"avg_rating\",\n    \"category\".\"name\" AS \"category_name\",\n    \"category\".\"slug\" AS \"category_slug\",\n    \"company\".\"name\" AS \"company_name\",\n    \"company\".\"logo\" AS \"company_logo\",\n    \"company\".\"slug\" AS \"company_slug\",\n    (\n        SELECT \"experience_image\".\"public_url\"\n        FROM \"experience_images\" \"experience_image\"\n        WHERE \"experience\".\"id\" = \"experience_image\".\"experience_id\"\n        AND \"experience_image\".\"is_primary\" = true\n        LIMIT 1\n    ) AS \"primary_image_public_url\",\n    jsonb_build_object(\n        'name', \"experience_location\".\"name\",\n        'address', \"experience_location\".\"address\",\n        'lat', \"experience_location\".\"lat\",\n        'long', \"experience_location\".\"long\",\n        'city', \"experience_location\".\"city\",\n        'state', \"experience_location\".\"state\"\n    ) AS \"primary_location\"\n\nFROM\n    \"experience_wishlist\" \"experience_wishlist\"\nLEFT JOIN\n    \"experiences\" \"experience\"\n    ON \"experience_wishlist\".\"experience_id\" = \"experience\".\"id\" \nLEFT JOIN\n    \"categories\" \"category\"\n    ON \"experience\".\"category_id\" = \"category\".\"id\"\nLEFT JOIN\n    \"companies\" \"company\"\n    ON \"experience\".\"company_id\" = \"company\".\"id\"\nLEFT JOIN\n    \"experience_locations\" \"experience_location\"\n    ON \"experience\".\"id\" = \"experience_location\".\"experience_id\"\nWHERE \"experience\".\"status\" = 'PUBLISHED'\n\nUNION\n\nSELECT\n    \"training_wishlist\".\"user_id\" AS \"user_id\",\n    \"training_wishlist\".\"training_id\" AS \"asset_id\",\n    'training' AS \"asset_type\",\n    \"training\".\"name\" AS \"name\",\n    \"training\".\"slug\" AS \"slug\",\n    \"training\".\"short_description\" AS \"short_description\",\n    \"training\".\"display_priority\" AS \"display_priority\",\n    \"training\".\"category_id\" AS \"category_id\",\n    \"training\".\"company_id\" AS \"company_id\",\n    \"training\".\"tags\" AS \"tags\",\n    \"training\".\"booking_price\" AS \"booking_price\",\n    \"training\".\"date_range\" AS \"date_range\",\n    \"training\".\"quantity\" AS \"quantity\",\n    \"training\".\"ratings_count\" AS \"ratings_count\",\n    \"training\".\"avg_rating\" AS \"avg_rating\",\n    \"category\".\"name\" AS \"category_name\",\n    \"category\".\"slug\" AS \"category_slug\",\n    \"company\".\"name\" AS \"company_name\",\n    \"company\".\"logo\" AS \"company_logo\",\n    \"company\".\"slug\" AS \"company_slug\",\n    (\n        SELECT \"training_image\".\"public_url\"\n        FROM \"training_images\" \"training_image\"\n        WHERE \"training\".\"id\" = \"training_image\".\"training_id\"\n        AND \"training_image\".\"is_primary\" = true\n        LIMIT 1\n    ) AS \"primary_image_public_url\",\n    jsonb_build_object(\n        'name', \"training_location\".\"name\",\n        'address', \"training_location\".\"address\",\n        'lat', \"training_location\".\"lat\",\n        'long', \"training_location\".\"long\",\n        'city', \"training_location\".\"city\",\n        'state', \"training_location\".\"state\"\n    ) AS \"primary_location\"\nFROM\n    \"training_wishlist\" \"training_wishlist\"\nLEFT JOIN\n    \"trainings\" \"training\"\n    ON \"training_wishlist\".\"training_id\" = \"training\".\"id\"\nLEFT JOIN\n    \"categories\" \"category\"\n    ON \"training\".\"category_id\" = \"category\".\"id\"\nLEFT JOIN\n    \"companies\" \"company\"\n    ON \"training\".\"company_id\" = \"company\".\"id\"\nLEFT JOIN\n    \"training_locations\" \"training_location\"\n    ON \"training\".\"id\" = \"training_location\".\"training_id\"\nWHERE \"training\".\"status\" = 'PUBLISHED'"]);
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
        `, ["public","VIEW","company_ratings_view","SELECT\n    \"product\".\"company_id\" AS \"company_id\",\n    SUM(\"product\".\"ratings_sum\") AS \"ratings_sum\",\n    SUM(\"product\".\"ratings_count\") AS \"ratings_count\"\nFROM\n    \"products\" \"product\"\nGROUP BY\n    \"product\".\"company_id\"\n\nUNION\n\nSELECT\n    \"experience\".\"company_id\" AS \"company_id\",\n    SUM(\"experience\".\"ratings_sum\") AS \"ratings_sum\",\n    SUM(\"experience\".\"ratings_count\") AS \"ratings_count\"\nFROM\n    \"experiences\" \"experience\"\nGROUP BY\n    \"experience\".\"company_id\"\n\nUNION\n\nSELECT\n    \"training\".\"company_id\" AS \"company_id\",\n    SUM(\"training\".\"ratings_sum\") AS \"ratings_sum\",\n    SUM(\"training\".\"ratings_count\") AS \"ratings_count\"\nFROM\n    \"trainings\" \"training\"\nGROUP BY\n    \"training\".\"company_id\""]);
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
        `, ["public","VIEW","website_search_view","SELECT\n    \"product\".\"id\" AS \"asset_id\",\n    'product' AS \"asset_type\",\n    \"product\".\"name\" AS \"name\",\n    \"product\".\"slug\" AS \"slug\",\n    \"product\".\"tags\" AS \"tags\",\n    \"category\".\"name\" AS \"category_name\",\n    \"company\".\"display_name\" AS \"company_name\"\nFROM\n    \"products\" \"product\"\nLEFT JOIN\n    \"categories\" \"category\"\n    ON \"product\".\"category_id\" = \"category\".\"id\"\nLEFT JOIN\n    \"companies\" \"company\"\n    ON \"product\".\"company_id\" = \"company\".\"id\"\nWHERE \"product\".\"status\" = 'PUBLISHED' \n\nUNION\n\nSELECT\n    \"experience\".\"id\" AS \"asset_id\",\n    'experience' AS \"asset_type\",\n    \"experience\".\"name\" AS \"name\",\n    \"experience\".\"slug\" AS \"slug\",\n    \"experience\".\"tags\" AS \"tags\",\n    \"category\".\"name\" AS \"category_name\",\n    \"company\".\"display_name\" AS \"company_name\"\nFROM\n    \"experiences\" \"experience\"\nLEFT JOIN\n    \"categories\" \"category\"\n    ON \"experience\".\"category_id\" = \"category\".\"id\"\nLEFT JOIN\n    \"companies\" \"company\"\n    ON \"experience\".\"company_id\" = \"company\".\"id\"\nWHERE \"experience\".\"status\" = 'PUBLISHED' \n\nUNION\n\nSELECT\n    \"training\".\"id\" AS \"asset_id\",\n    'training' AS \"asset_type\",\n    \"training\".\"name\" AS \"name\",\n    \"training\".\"slug\" AS \"slug\",\n    \"training\".\"tags\" AS \"tags\",\n    \"category\".\"name\" AS \"category_name\",\n    \"company\".\"display_name\" AS \"company_name\"\nFROM\n    \"trainings\" \"training\"\nLEFT JOIN\n    \"categories\" \"category\"\n    ON \"training\".\"category_id\" = \"category\".\"id\"\nLEFT JOIN\n    \"companies\" \"company\"\n    ON \"training\".\"company_id\" = \"company\".\"id\"\nWHERE \"training\".\"status\" = 'PUBLISHED'"]);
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
        `, ["public","VIEW","report_view","SELECT\n  \"booking\".\"id\" AS \"id\",\n  \"booking\".\"created_at\" AS \"created_at\",\n  \"booking\".\"invoice_date\" AS \"invoice_date\",\n  'Booking' AS \"transaction_type\",\n  \"booking\".\"total\" AS \"total\",\n  \"booking\".\"net_pg_fee\" AS \"net_pg_fee\",\n  \"booking\".\"net_commission\" AS \"net_commission\",\n  \"booking\".\"asset_name\" AS \"description\",\n  \"booking\".\"asset_type\" AS \"asset_type\",\n  \"booking\".\"company_id\" AS \"company_id\",\n  \"booking\".\"payout_id\" AS \"payout_id\",\n  \"payout\".\"payout_number\" AS \"payout_number\",\n  \"booking\".\"booking_number\" AS \"item_number\",\n  \"booking\".\"billing_first_name\" AS \"billing_first_name\",\n  \"booking\".\"billing_last_name\" AS \"billing_last_name\",\n  \"booking\".\"billing_city\" AS \"billing_city\",\n  \"booking\".\"billing_state\" AS \"billing_state\",\n  \"booking\".\"billing_country\" AS \"billing_country\",\n  \"booking\".\"billing_postal_code\" AS \"billing_postal_code\",\n  \"company\".\"name\" AS \"company_name\",\n  \"company\".\"gst_number\" AS \"company_gst_number\",\n  \"company\".\"pan_number\" AS \"company_pan_number\",\n  \"company_address\".\"city\" AS \"company_city\",\n  \"company_address\".\"state\" AS \"company_state\",\n  \"company_address\".\"country\" AS \"company_country\",\n  \"company_address\".\"postal_code\" AS \"company_postal_code\",\n  CONCAT(\"user\".\"first_name\",' ',\"user\".\"last_name\") AS \"user_full_name\",\n  (\"payout\".\"id\" is NOT Null AND \"payout\".\"status\" = 'PROCESSED') as \"is_settled\",\n  \"tax_slab\".\"slab\" AS \"tax_code\",\n  CASE\n    WHEN \"booking\".\"asset_type\" = 'training' THEN \n      json_agg(DISTINCT jsonb_build_object(\n        'id', \"bk_training_option\".\"id\",\n        'name', \"bk_training_option\".\"name\",\n        'quantity', \"bk_training_option\".\"quantity\",\n        'price', \"bk_training_option\".\"price\"\n      ))::jsonb\n    ELSE\n      json_agg(DISTINCT jsonb_build_object(\n        'id', \"bk_experience_option\".\"id\",\n        'name', \"bk_experience_option\".\"name\",\n        'quantity', \"bk_experience_option\".\"quantity\",\n        'price', \"bk_experience_option\".\"price\"\n      ))::jsonb\n  END AS \"booking_options\",\n  CASE\n    WHEN \"booking\".\"asset_type\" = 'training' THEN \"bk_training_schedule\".\"quantity\"\n    ELSE \"bk_experience_schedule\".\"quantity\"\n  END AS \"quantity\",\n  json_agg(json_build_object(\n    'id', \"booking_total\".\"id\",\n    'bookingId', \"booking_total\".\"booking_id\",\n    'type', \"booking_total\".\"type\",\n    'description', \"booking_total\".\"description\",\n    'rate', \"booking_total\".\"rate\",\n    'amount', \"booking_total\".\"amount\",\n    'billerId', \"booking_total\".\"biller_id\"\n  ))::jsonb AS \"booking_totals\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'TAX' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"net_taxes\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'SUB_TOTAL' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"sub_total\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'COMMISSION' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"commission\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'COMMISSION' THEN \"booking_total\".\"rate\"\n      ELSE 0\n    END\n  ) AS \"commission_rate\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'COMMISSION_TAX' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"commission_tax\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'COMMISSION_TAX' THEN \"booking_total\".\"rate\"\n      ELSE 0\n    END\n  ) AS \"commission_tax_rate\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'PG_FEE' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"pg_fee\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'PG_FEE_TAX' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"pg_fee_tax\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'PG_FEE_TAX' THEN \"booking_total\".\"rate\"\n      ELSE 0\n    END\n  ) AS \"pg_fee_tax_rate\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'TCS' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"tcs\",\n  \n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'TAX' AND \"booking_total\".\"description\" = 'CGST' THEN \"booking_total\".\"rate\"\n      ELSE 0\n    END\n  ) AS \"cgst_rate\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'TAX' AND \"booking_total\".\"description\" = 'SGST' THEN \"booking_total\".\"rate\"\n      ELSE 0\n    END\n  ) AS \"sgst_rate\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'TAX' AND \"booking_total\".\"description\" = 'IGST' THEN \"booking_total\".\"rate\"\n      ELSE 0\n    END\n  ) AS \"igst_rate\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'TAX' AND \"booking_total\".\"description\" = 'UTGST' THEN \"booking_total\".\"rate\"\n      ELSE 0\n    END\n  ) AS \"utgst_rate\",\n  \n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'TAX' AND \"booking_total\".\"description\" = 'CGST' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"cgst_amount\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'TAX' AND \"booking_total\".\"description\" = 'SGST' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"sgst_amount\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'TAX' AND \"booking_total\".\"description\" = 'IGST' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"igst_amount\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'TAX' AND \"booking_total\".\"description\" = 'UTGST' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"utgst_amount\",\n\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'SUB_TOTAL' THEN \"booking_total\".\"amount\"\n      WHEN \"booking_total\".\"type\" = 'TAX' AND \"company\".\"gst_number\" IS NOT NULL THEN \"booking_total\".\"amount\"\n      WHEN \"booking_total\".\"type\" = 'COMMISSION' THEN -\"booking_total\".\"amount\"\n      WHEN \"booking_total\".\"type\" = 'COMMISSION_TAX' THEN -\"booking_total\".\"amount\"\n      WHEN \"booking_total\".\"type\" = 'PG_FEE' THEN -\"booking_total\".\"amount\"\n      WHEN \"booking_total\".\"type\" = 'TCS' THEN -\"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"vendor_due\"\n  \n\nFROM\n  \"bookings\" \"booking\"\nLEFT JOIN\n  \"payouts\" \"payout\"\n  ON \"booking\".\"payout_id\" = \"payout\".\"id\"\nLEFT JOIN\n  \"companies\" \"company\"\n  ON \"booking\".\"company_id\" = \"company\".\"id\"\nLEFT JOIN\n  \"company_addresses\" \"company_address\"\n  ON \"company\".\"id\" = \"company_address\".\"company_id\" AND \"company_address\".\"is_verified\" = true\nLEFT JOIN\n  \"booking_totals\" \"booking_total\"\n  ON \"booking\".\"id\" = \"booking_total\".\"booking_id\"\nLEFT JOIN\n  \"trainings\" \"training\"\n  ON \"booking\".\"asset_id\" = \"training\".\"id\" AND \"booking\".\"asset_type\" = 'training'\nLEFT JOIN\n  \"booking_training_schedule\" \"bk_training_schedule\"\n  ON \"booking\".\"id\" = \"bk_training_schedule\".\"booking_id\" AND \"booking\".\"asset_type\" = 'training'\nLEFT JOIN\n  \"booking_training_option\" \"bk_training_option\"\n  ON \"booking\".\"id\" = \"bk_training_option\".\"booking_id\" AND \"booking\".\"asset_type\" = 'training'\nLEFT JOIN\n  \"experiences\" \"experience\"\n  ON \"booking\".\"asset_id\" = \"experience\".\"id\" AND \"booking\".\"asset_type\" = 'experience'\nLEFT JOIN\n  \"booking_experience_schedule\" \"bk_experience_schedule\"\n  ON \"booking\".\"id\" = \"bk_experience_schedule\".\"booking_id\" AND \"booking\".\"asset_type\" = 'experience'\nLEFT JOIN\n  \"booking_experience_option\" \"bk_experience_option\"\n  ON \"booking\".\"id\" = \"bk_experience_option\".\"booking_id\" AND \"booking\".\"asset_type\" = 'experience'\nLEFT JOIN\n  \"tax_slabs\" \"tax_slab\"\n  ON \"tax_slab\".\"id\" =\n    CASE\n      WHEN \"booking\".\"asset_type\" = 'training' THEN \"training\".\"tax_slab_id\"\n      ELSE \"experience\".\"tax_slab_id\"\n    END\nJOIN \n  \"users\" \"user\"\n  ON \"booking\".\"user_id\" = \"user\".\"id\"\nWHERE \n  \"booking\".\"deleted_at\" IS NULL\n  AND \"booking\".\"status\" IN ('COMPLETED', 'CANCELLED', 'REFUNDED','CONFIRMED','NO_SHOW','STARTED')\nGROUP BY\n  \"booking\".\"id\",\n  \"booking\".\"invoice_date\",\n  \"booking\".\"asset_name\",\n  \"booking\".\"asset_type\",\n  \"booking\".\"company_id\",\n  \"booking\".\"booking_number\",\n  \"booking\".\"billing_first_name\",\n  \"booking\".\"billing_last_name\",\n  \"booking\".\"billing_city\",\n  \"booking\".\"billing_state\",\n  \"booking\".\"billing_country\",\n  \"booking\".\"billing_postal_code\",\n  \"company\".\"name\",\n  \"company\".\"gst_number\",\n  \"company\".\"pan_number\",\n  \"company_address\".\"city\",\n  \"company_address\".\"state\",\n  \"company_address\".\"country\",\n  \"company_address\".\"postal_code\",\n  \"bk_training_schedule\".\"quantity\",\n  \"bk_experience_schedule\".\"quantity\",\n  \"tax_slab\".\"slab\",\n  \"user\".\"first_name\",\n  \"user\".\"last_name\",\n  \"payout\".\"id\"\n\n\nUNION\n\nSELECT\n  \"refund\".\"id\" AS \"id\",\n  \"refund\".\"created_at\" AS \"created_at\",\n  \"booking\".\"invoice_date\" AS \"invoice_date\",\n  'Refund' AS \"transaction_type\",\n  \"refund\".\"refund_amount\" AS \"total\",\n  NULL AS \"net_pg_fee\",\n  NULL AS \"net_commission\",\n  \"booking\".\"asset_name\" AS \"description\",\n  \"booking\".\"asset_type\" AS \"asset_type\",\n  \"booking\".\"company_id\" AS \"company_id\",\n  \"refund\".\"payout_id\" AS \"payout_id\",\n  \"payout\".\"payout_number\" AS \"payout_number\",\n  \"refund\".\"refund_number\" AS \"item_number\",\n  \"booking\".\"billing_first_name\" AS \"billing_first_name\",\n  \"booking\".\"billing_last_name\" AS \"billing_last_name\",\n  \"booking\".\"billing_city\" AS \"billing_city\",\n  \"booking\".\"billing_state\" AS \"billing_state\",\n  \"booking\".\"billing_country\" AS \"billing_country\",\n  \"booking\".\"billing_postal_code\" AS \"billing_postal_code\",\n  \"company\".\"name\" AS \"company_name\",\n  \"company\".\"gst_number\" AS \"company_gst_number\",\n  \"company\".\"pan_number\" AS \"company_pan_number\",\n  \"company_address\".\"city\" AS \"company_city\",\n  \"company_address\".\"state\" AS \"company_state\",\n  \"company_address\".\"country\" AS \"company_country\",\n  \"company_address\".\"postal_code\" AS \"company_postal_code\",\n  CONCAT(\"user\".\"first_name\",' ',\"user\".\"last_name\") AS \"user_full_name\",\n  (\"payout\".\"id\" is NOT Null AND \"payout\".\"status\" = 'PROCESSED') as \"is_settled\",\n  \"tax_slab\".\"slab\" AS \"tax_code\",\n  CASE\n    WHEN \"booking\".\"asset_type\" = 'training' THEN\n      json_agg(DISTINCT jsonb_build_object(\n        'id', \"bk_training_option\".\"id\",\n        'name', \"bk_training_option\".\"name\",\n        'quantity', \"bk_training_option\".\"quantity\",\n        'price', \"bk_training_option\".\"price\"\n      ))::jsonb\n    ELSE\n      json_agg(DISTINCT jsonb_build_object(\n        'id', \"bk_experience_option\".\"id\",\n        'name', \"bk_experience_option\".\"name\",\n        'quantity', \"bk_experience_option\".\"quantity\",\n        'price', \"bk_experience_option\".\"price\"\n      ))::jsonb\n  END AS \"booking_options\",\n  CASE\n    WHEN \"booking\".\"asset_type\" = 'training' THEN \"bk_training_schedule\".\"quantity\"\n    ELSE \"bk_experience_schedule\".\"quantity\"\n  END AS \"quantity\",\n  json_agg(json_build_object(\n    'id', \"refund_total\".\"id\",\n    'refundId', \"refund_total\".\"refund_id\",\n    'type', \"refund_total\".\"type\",\n    'description', \"refund_total\".\"description\",\n    'rate', \"refund_total\".\"rate\",\n    'amount', \"refund_total\".\"amount\",\n    'billerId', \"refund_total\".\"biller_id\"\n  ))::jsonb AS \"booking_totals\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'TAX' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"net_taxes\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'SUB_TOTAL' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"sub_total\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'COMMISSION' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"commission\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'COMMISSION' THEN \"refund_total\".\"rate\"\n      ELSE 0\n    END\n  ) AS \"commission_rate\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'COMMISSION_TAX' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"commission_tax\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'COMMISSION_TAX' THEN \"refund_total\".\"rate\"\n      ELSE 0\n    END\n  ) AS \"commission_tax_rate\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'PG_FEE' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"pg_fee\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'PG_FEE_TAX' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"pg_fee_tax\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'PG_FEE_TAX' THEN \"refund_total\".\"rate\"\n      ELSE 0\n    END\n  ) AS \"pg_fee_tax_rate\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'TCS' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"tcs\",\n  \n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'TAX' AND \"refund_total\".\"description\" = 'CGST' THEN \"refund_total\".\"rate\"\n      ELSE 0\n    END\n  ) AS \"cgst_rate\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'TAX' AND \"refund_total\".\"description\" = 'SGST' THEN \"refund_total\".\"rate\"\n      ELSE 0\n    END\n  ) AS \"sgst_rate\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'TAX' AND \"refund_total\".\"description\" = 'IGST' THEN \"refund_total\".\"rate\"\n      ELSE 0\n    END\n  ) AS \"igst_rate\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'TAX' AND \"refund_total\".\"description\" = 'UTGST' THEN \"refund_total\".\"rate\"\n      ELSE 0\n    END\n  ) AS \"utgst_rate\",\n  \n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'TAX' AND \"refund_total\".\"description\" = 'CGST' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"cgst_amount\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'TAX' AND \"refund_total\".\"description\" = 'SGST' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"sgst_amount\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'TAX' AND \"refund_total\".\"description\" = 'IGST' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"igst_amount\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'TAX' AND \"refund_total\".\"description\" = 'UTGST' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"utgst_amount\",\n\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'SUB_TOTAL' THEN \"refund_total\".\"amount\"\n      WHEN \"refund_total\".\"type\" = 'TAX' AND \"company\".\"gst_number\" IS NOT NULL THEN \"refund_total\".\"amount\"\n      WHEN \"refund_total\".\"type\" = 'COMMISSION' THEN -\"refund_total\".\"amount\"\n      WHEN \"refund_total\".\"type\" = 'COMMISSION_TAX' THEN -\"refund_total\".\"amount\"\n      WHEN \"refund_total\".\"type\" = 'PG_FEE' THEN -\"refund_total\".\"amount\"\n      WHEN \"refund_total\".\"type\" = 'TCS' THEN -\"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"vendor_due\"\n\n\nFROM\n  \"refunds\" \"refund\"\nLEFT JOIN\n  \"bookings\" \"booking\"\n  ON \"refund\".\"booking_id\" = \"booking\".\"id\"\nLEFT JOIN\n  \"refund_totals\" \"refund_total\"\n  ON \"refund\".\"id\" = \"refund_total\".\"refund_id\"\nLEFT JOIN\n  \"payouts\" \"payout\"\n  ON \"refund\".\"payout_id\" = \"payout\".\"id\"\nLEFT JOIN\n  \"companies\" \"company\"\n  ON \"booking\".\"company_id\" = \"company\".\"id\"\nLEFT JOIN\n  \"company_addresses\" \"company_address\"\n  ON \"company\".\"id\" = \"company_address\".\"company_id\" AND \"company_address\".\"is_verified\" = true\nLEFT JOIN\n  \"trainings\" \"training\"\n  ON \"booking\".\"asset_id\" = \"training\".\"id\" AND \"booking\".\"asset_type\" = 'training'\nLEFT JOIN\n  \"booking_training_schedule\" \"bk_training_schedule\"\n  ON \"booking\".\"id\" = \"bk_training_schedule\".\"booking_id\" AND \"booking\".\"asset_type\" = 'training'\nLEFT JOIN\n  \"booking_training_option\" \"bk_training_option\"\n  ON \"booking\".\"id\" = \"bk_training_option\".\"booking_id\" AND \"booking\".\"asset_type\" = 'training'\nLEFT JOIN\n  \"experiences\" \"experience\"\n  ON \"booking\".\"asset_id\" = \"experience\".\"id\" AND \"booking\".\"asset_type\" = 'experience'\nLEFT JOIN\n  \"booking_experience_schedule\" \"bk_experience_schedule\"\n  ON \"booking\".\"id\" = \"bk_experience_schedule\".\"booking_id\" AND \"booking\".\"asset_type\" = 'experience'\nLEFT JOIN\n  \"booking_experience_option\" \"bk_experience_option\"\n  ON \"booking\".\"id\" = \"bk_experience_option\".\"booking_id\" AND \"booking\".\"asset_type\" = 'experience'\nLEFT JOIN\n  \"tax_slabs\" \"tax_slab\"\n  ON \"tax_slab\".\"id\" =\n    CASE\n      WHEN \"booking\".\"asset_type\" = 'training' THEN \"training\".\"tax_slab_id\"\n      ELSE \"experience\".\"tax_slab_id\"\n    END\nJOIN \n  \"users\" \"user\"\n  ON \"booking\".\"user_id\" = \"user\".\"id\"\nWHERE \n  \"refund\".\"deleted_at\" IS NULL\n  AND \"refund\".\"status\" = 'PROCESSED'\nGROUP BY\n  \"refund\".\"id\",\n  \"booking\".\"invoice_date\",\n  \"booking\".\"asset_name\",\n  \"booking\".\"asset_type\",\n  \"booking\".\"company_id\",\n  \"booking\".\"booking_number\",\n  \"booking\".\"billing_first_name\",\n  \"booking\".\"billing_last_name\",\n  \"booking\".\"billing_city\",\n  \"booking\".\"billing_state\",\n  \"booking\".\"billing_country\",\n  \"booking\".\"billing_postal_code\",\n  \"company\".\"name\",\n  \"company\".\"gst_number\",\n  \"company\".\"pan_number\",\n  \"company_address\".\"city\",\n  \"company_address\".\"state\",\n  \"company_address\".\"country\",\n  \"company_address\".\"postal_code\",\n  \"bk_training_schedule\".\"quantity\",\n  \"bk_experience_schedule\".\"quantity\",\n  \"tax_slab\".\"slab\",\n  \"user\".\"first_name\",\n  \"user\".\"last_name\",\n  \"payout\".\"id\""]);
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
        `, ["public","VIEW","transaction_view","SELECT\n  \"booking\".\"id\" AS \"id\",\n  \"booking\".\"created_at\" AS \"created_at\",\n  \"booking\".\"invoice_date\" AS \"available_on\",\n  'Booking' AS \"transaction_type\",\n  \"booking\".\"total\" AS \"total\",\n  \"booking\".\"net_pg_fee\" AS \"net_pg_fee\",\n  \"booking\".\"net_commission\" AS \"net_commission\",\n  \"booking\".\"asset_name\" AS \"description\",\n  \"booking\".\"company_id\" AS \"company_id\",\n  \"booking\".\"payout_id\" AS \"payout_id\",\n  \"payout\".\"payout_number\" AS \"payout_number\",\n  \"booking\".\"booking_number\" AS \"booking_number\",\n  \"booking\".\"billing_first_name\" AS \"billing_first_name\",\n  \"booking\".\"billing_last_name\" AS \"billing_last_name\",\n  CONCAT(\"user\".\"first_name\",' ',\"user\".\"last_name\") AS \"user_full_name\",\n  (\"payout\".\"id\" is NOT Null AND \"payout\".\"status\" = 'PROCESSED') as \"is_settled\",\n  json_agg(json_build_object(\n    'id', \"booking_total\".\"id\",\n    'bookingId', \"booking_total\".\"booking_id\",\n    'type', \"booking_total\".\"type\",\n    'description', \"booking_total\".\"description\",\n    'rate', \"booking_total\".\"rate\",\n    'amount', \"booking_total\".\"amount\",\n    'billerId', \"booking_total\".\"biller_id\"\n  ))::jsonb AS \"booking_totals\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'TAX' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"net_taxes\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'SUB_TOTAL' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"sub_total\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'COMMISSION' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"commission\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'COMMISSION_TAX' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"commission_tax\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'PG_FEE' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"pg_fee\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'PG_FEE_TAX' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"pg_fee_tax\",\n  SUM(\n    CASE\n      WHEN \"booking_total\".\"type\" = 'TCS' THEN \"booking_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"tcs\"\n  \n\nFROM\n  \"bookings\" \"booking\"\nLEFT JOIN\n  \"payouts\" \"payout\"\n  ON \"booking\".\"payout_id\" = \"payout\".\"id\"\nLEFT JOIN\n  \"booking_totals\" \"booking_total\"\n  ON \"booking\".\"id\" = \"booking_total\".\"booking_id\"\nJOIN \n  \"users\" \"user\"\n  ON \"booking\".\"user_id\" = \"user\".\"id\"\nWHERE \n  \"booking\".\"deleted_at\" IS NULL\n  AND \"booking\".\"status\" IN ('COMPLETED', 'CANCELLED', 'REFUNDED','CONFIRMED','NO_SHOW','STARTED')\nGROUP BY\n  \"booking\".\"id\",\n  \"booking\".\"invoice_date\",\n  \"booking\".\"asset_name\",\n  \"booking\".\"company_id\",\n  \"booking\".\"booking_number\",\n  \"booking\".\"billing_first_name\",\n  \"booking\".\"billing_last_name\",\n  \"user\".\"first_name\",\n  \"user\".\"last_name\",\n  \"payout\".\"id\"\n\n\nUNION\n\nSELECT\n  \"refund\".\"id\" AS \"id\",\n  \"refund\".\"created_at\" AS \"created_at\",\n  \"booking\".\"invoice_date\" AS \"available_on\",\n  'Refund' AS \"transaction_type\",\n  \"refund\".\"refund_amount\" AS \"total\",\n  NULL AS \"net_pg_fee\",\n  NULL AS \"net_commission\",\n  \"booking\".\"asset_name\" AS \"description\",\n  \"booking\".\"company_id\" AS \"company_id\",\n  \"refund\".\"payout_id\" AS \"payout_id\",\n  \"payout\".\"payout_number\" AS \"payout_number\",\n  \"booking\".\"booking_number\" AS \"booking_number\",\n  \"booking\".\"billing_first_name\" AS \"billing_first_name\",\n  \"booking\".\"billing_last_name\" AS \"billing_last_name\",\n  CONCAT(\"user\".\"first_name\",' ',\"user\".\"last_name\") AS \"user_full_name\",\n  (\"payout\".\"id\" is NOT Null AND \"payout\".\"status\" = 'PROCESSED') as \"is_settled\",\n  json_agg(json_build_object(\n    'id', \"refund_total\".\"id\",\n    'refundId', \"refund_total\".\"refund_id\",\n    'type', \"refund_total\".\"type\",\n    'description', \"refund_total\".\"description\",\n    'rate', \"refund_total\".\"rate\",\n    'amount', \"refund_total\".\"amount\",\n    'billerId', \"refund_total\".\"biller_id\"\n  ))::jsonb AS \"booking_totals\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'TAX' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"net_taxes\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'SUB_TOTAL' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"sub_total\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'COMMISSION' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"commission\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'COMMISSION_TAX' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"commission_tax\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'PG_FEE' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"pg_fee\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'PG_FEE_TAX' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"pg_fee_tax\",\n  SUM(\n    CASE\n      WHEN \"refund_total\".\"type\" = 'TCS' THEN \"refund_total\".\"amount\"\n      ELSE 0\n    END\n  ) AS \"tcs\"\n\nFROM\n  \"refunds\" \"refund\"\nLEFT JOIN\n  \"bookings\" \"booking\"\n  ON \"refund\".\"booking_id\" = \"booking\".\"id\"\nLEFT JOIN\n  \"refund_totals\" \"refund_total\"\n  ON \"refund\".\"id\" = \"refund_total\".\"refund_id\"\nLEFT JOIN\n  \"payouts\" \"payout\"\n  ON \"refund\".\"payout_id\" = \"payout\".\"id\"\nJOIN \n  \"users\" \"user\"\n  ON \"booking\".\"user_id\" = \"user\".\"id\"\nWHERE \n  \"refund\".\"deleted_at\" IS NULL\n  AND \"refund\".\"status\" = 'PROCESSED'\nGROUP BY\n  \"refund\".\"id\",\n  \"booking\".\"invoice_date\",\n  \"booking\".\"asset_name\",\n  \"booking\".\"company_id\",\n  \"booking\".\"booking_number\",\n  \"booking\".\"billing_first_name\",\n  \"booking\".\"billing_last_name\",\n  \"user\".\"first_name\",\n  \"user\".\"last_name\",\n  \"payout\".\"id\""]);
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
        `, ["public","VIEW","referral_view","SELECT\n    \"training_referral\".\"id\" AS \"id\",\n    \"training_referral\".\"user_id\" AS \"user_id\",\n    \"training_referral\".\"training_id\" AS \"asset_id\",\n    'training' AS \"asset_type\",\n    \"training_referral\".\"message\" AS \"message\",\n    \"training_referral\".\"source\" AS \"source\",\n    \"training_referral\".\"request_status\" AS \"request_status\",\n    \"training\".\"company_id\" AS \"company_id\",\n    \"training_referral\".\"updated_at\" AS \"updated_at\",\n    \"training\".\"name\" AS \"asset_name\",\n    \"training\".\"slug\" AS \"slug\",\n    \"user\".\"first_name\" AS \"first_name\",\n    \"user\".\"last_name\" AS \"last_name\",\n    \"training_referral\".\"email\" AS \"email\",\n    (\n        SELECT \"training_image\".\"public_url\"\n        FROM \"training_images\" \"training_image\"\n        WHERE \"training\".\"id\" = \"training_image\".\"training_id\"\n        AND \"training_image\".\"is_primary\" = true\n        LIMIT 1\n    ) AS \"primary_image_public_url\"\nFROM\n    \"training_referrals\" \"training_referral\"\nLEFT JOIN\n    \"trainings\" \"training\"\n    ON \"training_referral\".\"training_id\" = \"training\".\"id\"\nLEFT JOIN\n    \"users\" \"user\"\n    ON \"training_referral\".\"email\" = \"user\".\"email\"\nWHERE \"training_referral\".\"deleted_at\" IS NULL\n\nUNION\n\nSELECT\n    \"product_referral\".\"id\" AS \"id\",\n    \"product_referral\".\"user_id\" AS \"user_id\",\n    \"product_referral\".\"product_id\" AS \"asset_id\",\n    'product' AS \"asset_type\",\n    \"product_referral\".\"message\" AS \"message\",\n    \"product_referral\".\"source\" AS \"source\",\n    \"product_referral\".\"request_status\" AS \"request_status\",\n    \"product\".\"company_id\" AS \"company_id\",\n    \"product_referral\".\"updated_at\" AS \"updated_at\",\n    \"product\".\"name\" AS \"asset_name\",\n    \"product\".\"slug\" AS \"slug\",\n    \"user\".\"first_name\" AS \"first_name\",\n    \"user\".\"last_name\" AS \"last_name\",\n    \"product_referral\".\"email\" AS \"email\",\n    (\n        SELECT \"product_image\".\"public_url\"\n        FROM \"product_images\" \"product_image\"\n        WHERE \"product\".\"id\" = \"product_image\".\"product_id\"\n        AND \"product_image\".\"is_primary\" = true\n        LIMIT 1\n    ) AS \"primary_image_public_url\"\n\nFROM\n    \"product_referrals\" \"product_referral\"\nLEFT JOIN\n    \"products\" \"product\"\n    ON \"product_referral\".\"product_id\" = \"product\".\"id\"\nLEFT JOIN\n    \"users\" \"user\"\n    ON \"product_referral\".\"email\" = \"user\".\"email\"\nWHERE \"product_referral\".\"deleted_at\" IS NULL\n\nUNION\n\nSELECT\n    \"experience_referral\".\"id\" AS \"id\",\n    \"experience_referral\".\"user_id\" AS \"user_id\",\n    \"experience_referral\".\"experience_id\" AS \"asset_id\",\n    'experience' AS \"asset_type\",\n    \"experience_referral\".\"message\" AS \"message\",\n    \"experience_referral\".\"source\" AS \"source\",\n    \"experience_referral\".\"request_status\" AS \"request_status\",\n    \"experience\".\"company_id\" AS \"company_id\",\n    \"experience_referral\".\"updated_at\" AS \"updated_at\",\n    \"experience\".\"name\" AS \"asset_name\",\n    \"experience\".\"slug\" AS \"slug\",\n    \"user\".\"first_name\" AS \"first_name\",\n    \"user\".\"last_name\" AS \"last_name\",\n    \"experience_referral\".\"email\" AS \"email\",\n    (\n        SELECT \"experience_image\".\"public_url\"\n        FROM \"experience_images\" \"experience_image\"\n        WHERE \"experience\".\"id\" = \"experience_image\".\"experience_id\"\n        AND \"experience_image\".\"is_primary\" = true\n        LIMIT 1\n    ) AS \"primary_image_public_url\"\nFROM\n    \"experience_referrals\" \"experience_referral\"\nLEFT JOIN\n    \"experiences\" \"experience\"\n    ON \"experience_referral\".\"experience_id\" = \"experience\".\"id\"\nLEFT JOIN\n    \"users\" \"user\"\n    ON \"experience_referral\".\"email\" = \"user\".\"email\"\nWHERE \"experience_referral\".\"deleted_at\" IS NULL"]);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DELETE FROM "typeorm_metadata"
            WHERE "type" = $1
                AND "name" = $2
                AND "schema" = $3
        `, ["VIEW","referral_view","public"]);
        await queryRunner.query(`
            DROP VIEW "referral_view"
        `);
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
            DELETE FROM "typeorm_metadata"
            WHERE "type" = $1
                AND "name" = $2
                AND "schema" = $3
        `, ["VIEW","report_view","public"]);
        await queryRunner.query(`
            DROP VIEW "report_view"
        `);
        await queryRunner.query(`
            DELETE FROM "typeorm_metadata"
            WHERE "type" = $1
                AND "name" = $2
                AND "schema" = $3
        `, ["VIEW","website_search_view","public"]);
        await queryRunner.query(`
            DROP VIEW "website_search_view"
        `);
        await queryRunner.query(`
            DELETE FROM "typeorm_metadata"
            WHERE "type" = $1
                AND "name" = $2
                AND "schema" = $3
        `, ["VIEW","company_ratings_view","public"]);
        await queryRunner.query(`
            DROP VIEW "company_ratings_view"
        `);
        await queryRunner.query(`
            DELETE FROM "typeorm_metadata"
            WHERE "type" = $1
                AND "name" = $2
                AND "schema" = $3
        `, ["VIEW","user_wishlist_view","public"]);
        await queryRunner.query(`
            DROP VIEW "user_wishlist_view"
        `);
        await queryRunner.query(`
            ALTER TABLE "concierge_request_history" DROP CONSTRAINT "FK_e47583dc59b3ffc4e4246c12a04"
        `);
        await queryRunner.query(`
            ALTER TABLE "concierge_request_history" DROP CONSTRAINT "FK_7eb6d2f3ee497da1a73b6bbc78d"
        `);
        await queryRunner.query(`
            ALTER TABLE "concierge_requests" DROP CONSTRAINT "FK_50cb0558d797ec6a8e0fafcfe0e"
        `);
        await queryRunner.query(`
            ALTER TABLE "hero_sections" DROP CONSTRAINT "FK_81785e13ad626ca75bdb3847226"
        `);
        await queryRunner.query(`
            ALTER TABLE "hero_sections" DROP CONSTRAINT "FK_ee1fa895220a4a04bb6a3abf84d"
        `);
        await queryRunner.query(`
            ALTER TABLE "hero_sections" DROP CONSTRAINT "FK_0b049a50d19a4ccea1dcea04b47"
        `);
        await queryRunner.query(`
            ALTER TABLE "hero_sections" DROP CONSTRAINT "FK_6bd3a68980a91631368eff39628"
        `);
        await queryRunner.query(`
            ALTER TABLE "hero_section_images" DROP CONSTRAINT "FK_c2ba6a42893eb41fd2bcb3d9eca"
        `);
        await queryRunner.query(`
            ALTER TABLE "hero_section_images" DROP CONSTRAINT "FK_d3cb9a596ef6a1c5e4703e0e158"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_waitlist" DROP CONSTRAINT "FK_3aba27cc7a5f77e843c12da2b82"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_waitlist" DROP CONSTRAINT "FK_572194a98d7ba508a1a7044272f"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_waitlist" DROP CONSTRAINT "FK_8450d5e4817458476c66995987c"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_waitlist" DROP CONSTRAINT "FK_92376e1f721dfedda6e127237ee"
        `);
        await queryRunner.query(`
            ALTER TABLE "bank_verifications" DROP CONSTRAINT "FK_dd2890ce18a045993bf857d1689"
        `);
        await queryRunner.query(`
            ALTER TABLE "bank_verifications" DROP CONSTRAINT "FK_76d5d39a1d46a81cd25f76688e7"
        `);
        await queryRunner.query(`
            ALTER TABLE "bank_verifications" DROP CONSTRAINT "FK_ef9449534fb56314f7a0305ec99"
        `);
        await queryRunner.query(`
            ALTER TABLE "payouts" DROP CONSTRAINT "FK_e3e86deec1dbff57057814c1d0d"
        `);
        await queryRunner.query(`
            ALTER TABLE "payouts" DROP CONSTRAINT "FK_821efd86337a4e1a4208fd4f081"
        `);
        await queryRunner.query(`
            ALTER TABLE "payouts" DROP CONSTRAINT "FK_539c61007e4ef70fcdd13cf56c3"
        `);
        await queryRunner.query(`
            ALTER TABLE "payouts" DROP CONSTRAINT "FK_f3b50bc37ab959d99142d65236f"
        `);
        await queryRunner.query(`
            ALTER TABLE "payouts" DROP CONSTRAINT "FK_349d5509dfdbb84b970f87fe003"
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
            ALTER TABLE "invoice_totals" DROP CONSTRAINT "FK_3f21e4e23c9369110c4f6349974"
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
            ALTER TABLE "refunds" DROP CONSTRAINT "FK_347052e6fb2a83ced790940ce49"
        `);
        await queryRunner.query(`
            ALTER TABLE "refunds" DROP CONSTRAINT "FK_519a208830066f3f7999b756310"
        `);
        await queryRunner.query(`
            ALTER TABLE "refunds" DROP CONSTRAINT "FK_79e695ddb64f5784eb2e001719d"
        `);
        await queryRunner.query(`
            ALTER TABLE "refunds" DROP CONSTRAINT "FK_f684e9e99778c65c21c32975d79"
        `);
        await queryRunner.query(`
            ALTER TABLE "refunds" DROP CONSTRAINT "FK_dec404f669cb40230fa3a4ef84d"
        `);
        await queryRunner.query(`
            ALTER TABLE "refund_totals" DROP CONSTRAINT "FK_7d54baba37f9a3e4a7227180f5a"
        `);
        await queryRunner.query(`
            ALTER TABLE "refund_requests" DROP CONSTRAINT "FK_066a7fa3eb766591653f587d396"
        `);
        await queryRunner.query(`
            ALTER TABLE "refund_requests" DROP CONSTRAINT "FK_0b2d567601e8b2233bbd324d2e3"
        `);
        await queryRunner.query(`
            ALTER TABLE "refund_requests" DROP CONSTRAINT "FK_7aa4506909ab6ac0aa2cf36597b"
        `);
        await queryRunner.query(`
            ALTER TABLE "refund_request_history" DROP CONSTRAINT "FK_b56e2ec03b35a7caaaffe10024c"
        `);
        await queryRunner.query(`
            ALTER TABLE "refund_request_history" DROP CONSTRAINT "FK_31252e10c49df52d447aae565b0"
        `);
        await queryRunner.query(`
            ALTER TABLE "refund_history" DROP CONSTRAINT "FK_4c1acbe8ce17d9ef7fabb641c70"
        `);
        await queryRunner.query(`
            ALTER TABLE "refund_history" DROP CONSTRAINT "FK_b3e599d53ad2db8152c75f5d12b"
        `);
        await queryRunner.query(`
            ALTER TABLE "order_history" DROP CONSTRAINT "FK_3e8ecdec907bbf6d4cceb3ab2a4"
        `);
        await queryRunner.query(`
            ALTER TABLE "order_history" DROP CONSTRAINT "FK_066a95bf8e262b1c4436a10b496"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_history" DROP CONSTRAINT "FK_c681efc3c79b5843a42ef5015f7"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_history" DROP CONSTRAINT "FK_ed0845452e48aac17fd5c4af9ae"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_history" DROP CONSTRAINT "FK_f08e3c2eb4dfb37ae3acb3c4d53"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_history" DROP CONSTRAINT "FK_e275c25e9623ba497544cce3e7c"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_option" DROP CONSTRAINT "FK_50e0dc5c17db198df3cc3f44977"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_option" DROP CONSTRAINT "FK_f8134f5f46dc574345ba1dd21b6"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_option" DROP CONSTRAINT "FK_0851d919c5d75881b689724bae1"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule" DROP CONSTRAINT "FK_6876babb160196e6016ad1b3194"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule" DROP CONSTRAINT "FK_a5bd4cd784762ab990fbded695b"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_experience_schedule" DROP CONSTRAINT "FK_f13b42f09d4ba948869f76bf6b6"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_wishlist" DROP CONSTRAINT "FK_4b764abafac0eb9a52cb06d0131"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_wishlist" DROP CONSTRAINT "FK_49b9f34ac2e43a9972123090c36"
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_72dbd3365e2977161f9dec96b1a"
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_64cd97487c5c42806458ab5520c"
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_cb3960d9aecf1d4f6384fc74a65"
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_12899d1ffe863f6193a4e249b6f"
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_44607e13eb7d1b0aaf199e5a75d"
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_f9f097c8fe4c528919588a10fc9"
        `);
        await queryRunner.query(`
            ALTER TABLE "bookings" DROP CONSTRAINT "FK_2ab7f927262f1f56d6f45bca107"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_refund_policy" DROP CONSTRAINT "FK_a0334057be4e192050595672b1f"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_totals" DROP CONSTRAINT "FK_753836b667e1900dcc62c0304e8"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_option" DROP CONSTRAINT "FK_d14f3046d250b4e56cced39c76a"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_option" DROP CONSTRAINT "FK_e02e0920464fbca3f539824d1a1"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_option" DROP CONSTRAINT "FK_7e3866eb49cf67b4bacb596e3c7"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule" DROP CONSTRAINT "FK_ad14df2c041204a692ed51f8f19"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule" DROP CONSTRAINT "FK_845f1e61859051b9a8388663dc5"
        `);
        await queryRunner.query(`
            ALTER TABLE "booking_training_schedule" DROP CONSTRAINT "FK_966c044126b06bf5390b9ad995f"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_booking_schedule" DROP CONSTRAINT "FK_f3aefcb7cf87b640f3fe8af33e1"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_booking_schedule" DROP CONSTRAINT "FK_a64abb007b0d9065ee203560f9b"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_status_history" DROP CONSTRAINT "FK_df32a7223345502735f29a82c40"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_status_history" DROP CONSTRAINT "FK_d4829c0a136a5c251fc9c605d08"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_price_options" DROP CONSTRAINT "FK_23ec6623af32372fde96fd5a729"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_price_options" DROP CONSTRAINT "FK_9d1f9d5587a914383c659466d2e"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_price_options" DROP CONSTRAINT "FK_937dd3de5e8cbe8c4851aa9c767"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_prices" DROP CONSTRAINT "FK_bc59c5abd45674bcf7f5e865e0e"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_prices" DROP CONSTRAINT "FK_b79e91ce656aeaf481850509f87"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_prices" DROP CONSTRAINT "FK_24016dc5b8a711bd6c74e135bd6"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_prices" DROP CONSTRAINT "FK_305723f9ff63e2e2c9ee8a2a621"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots" DROP CONSTRAINT "FK_bd79a8fcddb62b0345904594ec6"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots" DROP CONSTRAINT "FK_ea2dc3886296e9a3d3de96820c9"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots" DROP CONSTRAINT "FK_e36caff18cacb3ce8c47197483a"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_custom_slots" DROP CONSTRAINT "FK_0ca026818eada5e4de974b79a6a"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_schedule" DROP CONSTRAINT "FK_82e1f2f063c333ca60e8755fb5d"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_schedule" DROP CONSTRAINT "FK_5b75af657c98d39441b6ce90359"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_schedule" DROP CONSTRAINT "FK_8011247182f23a8a2fbdcd40ff3"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_slot_options" DROP CONSTRAINT "FK_7e664ef4634c25c6e5a6a2faad8"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_slot_options" DROP CONSTRAINT "FK_510c5ceb5038b3363f440202371"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_slot_options" DROP CONSTRAINT "FK_311b2990d625f563cabd269de4f"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_wishlist" DROP CONSTRAINT "FK_ff4b38cc97f906f4c80af7d9b65"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_wishlist" DROP CONSTRAINT "FK_79f16169085411340c6c072be88"
        `);
        await queryRunner.query(`
            ALTER TABLE "experiences" DROP CONSTRAINT "FK_980351c1f5e6662eccd8ff19ed9"
        `);
        await queryRunner.query(`
            ALTER TABLE "experiences" DROP CONSTRAINT "FK_13109601470eeaa7549a00d5371"
        `);
        await queryRunner.query(`
            ALTER TABLE "experiences" DROP CONSTRAINT "FK_2eaa2548147ed186b5250eff003"
        `);
        await queryRunner.query(`
            ALTER TABLE "experiences" DROP CONSTRAINT "FK_a5f321cea71688bba806d79cb5f"
        `);
        await queryRunner.query(`
            ALTER TABLE "experiences" DROP CONSTRAINT "FK_468225a632c587b3b31ff27568c"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_refund_policy" DROP CONSTRAINT "FK_256d5e4c594294acb556447ae04"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_refund_policy" DROP CONSTRAINT "FK_a93ad65b9fdcda2a5e4902c05f9"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_refund_policy" DROP CONSTRAINT "FK_7a27d89bab76236beb3dde773a5"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_referrals" DROP CONSTRAINT "FK_54da660fa88e41ed37cf25f0818"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_referrals" DROP CONSTRAINT "FK_8365a12027251391a37e8e12ab3"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_referrals" DROP CONSTRAINT "FK_e32950534693c8d8527376da76f"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_referrals" DROP CONSTRAINT "FK_72fc4955bdebcd6059ecf879fe3"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_reviews" DROP CONSTRAINT "FK_2c48047279b6bfaebd39597cfc9"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_reviews" DROP CONSTRAINT "FK_815055590821a895d1e6c38e51d"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_reviews" DROP CONSTRAINT "FK_a0d1d4b508a9e895475ed167599"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_reviews" DROP CONSTRAINT "FK_b9e579d99397dc29b4d02929baf"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_reviews" DROP CONSTRAINT "FK_492265de6f87587ddac83894435"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_reviews" DROP CONSTRAINT "FK_9716c1188c2a1fae4e78bde5e0a"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_review_ratings" DROP CONSTRAINT "FK_fae0de5f8a13ee7a1ace1f49c07"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_review_ratings" DROP CONSTRAINT "FK_163ba37666b79d3581d3bb6ad83"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_rating_attributes" DROP CONSTRAINT "FK_563c8f1d0683a6d0c496265108a"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_rating_attributes" DROP CONSTRAINT "FK_2e4c87869a5bc55e3daa73eee86"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_rating_stats" DROP CONSTRAINT "FK_62d4b03152dbd9a534096b31e24"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_rating_stats" DROP CONSTRAINT "FK_7e57124c00faaffbea7a79cab4d"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_locations" DROP CONSTRAINT "FK_2c914491799d897fc0bbe8b79d5"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_locations" DROP CONSTRAINT "FK_b8dd2dac245b85373d2f7c66993"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_locations" DROP CONSTRAINT "FK_8ac7d3056993e0fa93690fef2f7"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_docs" DROP CONSTRAINT "FK_d8fc05da50c6d18a96ab1e661b6"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_docs" DROP CONSTRAINT "FK_52d90691c73601bd48ae549eab9"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_docs" DROP CONSTRAINT "FK_c217e4635aaf3bb6f31de85174c"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_info_sections" DROP CONSTRAINT "FK_9936434bd1993f782b74f20f0b6"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_info_sections" DROP CONSTRAINT "FK_094a246cfed170130ff42962c02"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_info_sections" DROP CONSTRAINT "FK_1a2bbdb6582b1cb497aa4c57eef"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_images" DROP CONSTRAINT "FK_d66b47af0e0436237b421bea8cb"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_images" DROP CONSTRAINT "FK_69c3e8d447e84f266153c6d53d8"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_images" DROP CONSTRAINT "FK_dc79a352a43fac4d9815d034a61"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_status_history" DROP CONSTRAINT "FK_15d8bd82c0632a5321c5e6d2b12"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_status_history" DROP CONSTRAINT "FK_995c0cd4212919e817fffcdf0c1"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_schedule" DROP CONSTRAINT "FK_af8a3d82c98963b6a4f392c27af"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_schedule" DROP CONSTRAINT "FK_9c065cfa6155359071da0bb7a3b"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_schedule" DROP CONSTRAINT "FK_ad5faa2a95b9a545416d8c7cb55"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots" DROP CONSTRAINT "FK_7e2cf86409f802186bb53f3ed29"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots" DROP CONSTRAINT "FK_6bdc6cacb2d8b3de9668283b577"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots" DROP CONSTRAINT "FK_a09347146d6937610ffc42ab716"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_slots" DROP CONSTRAINT "FK_97c6602e9c45ca7d513f42c0d4d"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_prices" DROP CONSTRAINT "FK_5261491ef57ffb992ef027d742e"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_prices" DROP CONSTRAINT "FK_3609a6a748913b81d1eaa941bdf"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_prices" DROP CONSTRAINT "FK_1d15a036118965798634d96edaa"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_custom_prices" DROP CONSTRAINT "FK_86412b8fece2dd87431a75626b1"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_slot_options" DROP CONSTRAINT "FK_cc9caffd6ccdb058796a62c3849"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_slot_options" DROP CONSTRAINT "FK_383e9f8d47e9689a93a07790390"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_slot_options" DROP CONSTRAINT "FK_264bf17d89aa50df442635f36a1"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_price_options" DROP CONSTRAINT "FK_29b712a84a366034475d5a4cad8"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_price_options" DROP CONSTRAINT "FK_3c206b6f04169d56880a1ca452e"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_price_options" DROP CONSTRAINT "FK_84ef5ab5de7bcbc16aae119bc4b"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_wishlist" DROP CONSTRAINT "FK_500c195b88668685af5e510e8a4"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_wishlist" DROP CONSTRAINT "FK_d7cf35dd78a6e3e676d97e14084"
        `);
        await queryRunner.query(`
            ALTER TABLE "faq" DROP CONSTRAINT "FK_3f3f88890b5286bf53f9e3fb6b8"
        `);
        await queryRunner.query(`
            ALTER TABLE "faq" DROP CONSTRAINT "FK_b4a61e42335c373e6a4ead4b911"
        `);
        await queryRunner.query(`
            ALTER TABLE "faq" DROP CONSTRAINT "FK_e875a50c9da4d83c7450283cf92"
        `);
        await queryRunner.query(`
            ALTER TABLE "faq_categories" DROP CONSTRAINT "FK_0fd6161ada22a3caca043756fd0"
        `);
        await queryRunner.query(`
            ALTER TABLE "faq_categories" DROP CONSTRAINT "FK_c1face6ff03d82bc7f0b3e42532"
        `);
        await queryRunner.query(`
            ALTER TABLE "support_requests" DROP CONSTRAINT "FK_cc35b4096584fbc523e25eb7d7b"
        `);
        await queryRunner.query(`
            ALTER TABLE "referral_history" DROP CONSTRAINT "FK_cb6e74325c3fbc566ac4e3ddb42"
        `);
        await queryRunner.query(`
            ALTER TABLE "vendor_requests" DROP CONSTRAINT "FK_14a3f07ce47b9e4f0ecc23ac552"
        `);
        await queryRunner.query(`
            ALTER TABLE "vendor_requests" DROP CONSTRAINT "FK_528c04a4379107f5a96b3d2f193"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_certificate_options" DROP CONSTRAINT "FK_9e93d1e4246632fb33fe00f59bb"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_certificate_options" DROP CONSTRAINT "FK_6eb4a705e4724eecc9855d2718c"
        `);
        await queryRunner.query(`
            ALTER TABLE "experience_certificate_options" DROP CONSTRAINT "FK_47c55817070600a114558239749"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_certificate_options" DROP CONSTRAINT "FK_6625b28eccde3b23f0af6fdd53f"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_certificate_options" DROP CONSTRAINT "FK_0f45c08611df0cc78f502d40d6e"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_certificate_options" DROP CONSTRAINT "FK_d3858ecb66aa93df7a295f04552"
        `);
        await queryRunner.query(`
            ALTER TABLE "trainings" DROP CONSTRAINT "FK_d2765e08b91c4829aef71fccf67"
        `);
        await queryRunner.query(`
            ALTER TABLE "trainings" DROP CONSTRAINT "FK_6ec01ab63c4b9dd52ba6f22c37b"
        `);
        await queryRunner.query(`
            ALTER TABLE "trainings" DROP CONSTRAINT "FK_15b5414d7db4683f1654b3ff0a7"
        `);
        await queryRunner.query(`
            ALTER TABLE "trainings" DROP CONSTRAINT "FK_87acef3895839ddb65c2b13c436"
        `);
        await queryRunner.query(`
            ALTER TABLE "trainings" DROP CONSTRAINT "FK_c718b65c0de39e09e7c8a5b75bc"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_refund_policy" DROP CONSTRAINT "FK_b0b27f671ca9018f1f2a34b6f84"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_refund_policy" DROP CONSTRAINT "FK_8c60ad7883f033d0ee520a7d852"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_refund_policy" DROP CONSTRAINT "FK_f6530e22c20910e3f81419c2a86"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_referrals" DROP CONSTRAINT "FK_9cefe12fa823edf1121b4b5a4a3"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_referrals" DROP CONSTRAINT "FK_ad51ec2634da97d82a7bb75041c"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_referrals" DROP CONSTRAINT "FK_3842575eba66c7f42ba7a6f2d60"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_referrals" DROP CONSTRAINT "FK_8dbf03c03d396db96ccf8708734"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_reviews" DROP CONSTRAINT "FK_756fdaa6a25fe53d1452a6bd421"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_reviews" DROP CONSTRAINT "FK_0f811822559fb32403d0f6f9892"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_reviews" DROP CONSTRAINT "FK_aad9d84d980a9d126e4b6a65645"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_reviews" DROP CONSTRAINT "FK_50852e62196afc5ed8f77c436de"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_reviews" DROP CONSTRAINT "FK_523d69c98632b4d10114f7ec45c"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_reviews" DROP CONSTRAINT "FK_2dbb7fe5aea68e2bb1c5af4fd7b"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_review_ratings" DROP CONSTRAINT "FK_65315550442542a1385ff61a3e9"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_review_ratings" DROP CONSTRAINT "FK_9e0c9381b275a24e55c421bc287"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_rating_attributes" DROP CONSTRAINT "FK_f68fd6ce63db52e369ed8b5fb52"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_rating_attributes" DROP CONSTRAINT "FK_0d41cd16a298d9b528a232a2765"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_rating_stats" DROP CONSTRAINT "FK_add1beaeb87876d7a11c0a13f62"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_rating_stats" DROP CONSTRAINT "FK_c38d1cb347867330b2aaf026200"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_locations" DROP CONSTRAINT "FK_e0e3cec799945105ab4d302fb0a"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_locations" DROP CONSTRAINT "FK_aeb5954f8e27f1c622e80673ac8"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_locations" DROP CONSTRAINT "FK_44f3377747a131cd588ceceaa14"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_docs" DROP CONSTRAINT "FK_85f8a98ff8db1eabd8bde601411"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_docs" DROP CONSTRAINT "FK_703096d58b9774f73e457e7e96b"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_docs" DROP CONSTRAINT "FK_10b75133fd023f2b75ed8e59a50"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_info_sections" DROP CONSTRAINT "FK_ffe3369bece3a480d37ee669056"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_info_sections" DROP CONSTRAINT "FK_5734b121b29d8fc9bbf99d876f3"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_info_sections" DROP CONSTRAINT "FK_c6a944fb10a2c149df0284e6c2a"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_images" DROP CONSTRAINT "FK_e9f0a2a3ffeb5de8e5fb0e9a8ae"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_images" DROP CONSTRAINT "FK_ae314ad0ffcaee9c822a9f54432"
        `);
        await queryRunner.query(`
            ALTER TABLE "training_images" DROP CONSTRAINT "FK_8a7d71c2aa34327c6cf1bb9ef29"
        `);
        await queryRunner.query(`
            ALTER TABLE "certificates" DROP CONSTRAINT "FK_529786c23a097d1983bda57022a"
        `);
        await queryRunner.query(`
            ALTER TABLE "certificates" DROP CONSTRAINT "FK_88f90b1b9c635c14271e509cec0"
        `);
        await queryRunner.query(`
            ALTER TABLE "certificates" DROP CONSTRAINT "FK_e2ddf1c6945d78c7acb65019821"
        `);
        await queryRunner.query(`
            ALTER TABLE "certificates" DROP CONSTRAINT "FK_1ba0319dd7fcb40bb2ac4a28778"
        `);
        await queryRunner.query(`
            ALTER TABLE "company_bank_accounts" DROP CONSTRAINT "FK_7e565bb04022376bf27ad10fc05"
        `);
        await queryRunner.query(`
            ALTER TABLE "company_bank_accounts" DROP CONSTRAINT "FK_afcd5c449c96f3fff5cd5071c85"
        `);
        await queryRunner.query(`
            ALTER TABLE "company_bank_accounts" DROP CONSTRAINT "FK_ebe8fda736220384d70fa5c2ecc"
        `);
        await queryRunner.query(`
            ALTER TABLE "company_contacts" DROP CONSTRAINT "FK_50edce2ca98cee788f870831da7"
        `);
        await queryRunner.query(`
            ALTER TABLE "company_contacts" DROP CONSTRAINT "FK_8645032c8018384043db752c32c"
        `);
        await queryRunner.query(`
            ALTER TABLE "company_contacts" DROP CONSTRAINT "FK_71b4adc5d542c626f650d9d81e6"
        `);
        await queryRunner.query(`
            ALTER TABLE "service_locations" DROP CONSTRAINT "FK_43db8c27b349a8d1ed1a9f3b7c6"
        `);
        await queryRunner.query(`
            ALTER TABLE "service_locations" DROP CONSTRAINT "FK_8dbb7945863f9ac98e9b7c94c80"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_service_locations" DROP CONSTRAINT "FK_0803a02a8bf9997c8a5192da744"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_service_locations" DROP CONSTRAINT "FK_edc39bbee91705bb35b45d3dbcb"
        `);
        await queryRunner.query(`
            ALTER TABLE "products" DROP CONSTRAINT "FK_9fd67354030ca2c7974830f7a2e"
        `);
        await queryRunner.query(`
            ALTER TABLE "products" DROP CONSTRAINT "FK_9a5f6868c96e0069e699f33e124"
        `);
        await queryRunner.query(`
            ALTER TABLE "products" DROP CONSTRAINT "FK_b417f1726f6ccafb18730adffb0"
        `);
        await queryRunner.query(`
            ALTER TABLE "products" DROP CONSTRAINT "FK_473eb9b26cb37ea01e58ee6bbe7"
        `);
        await queryRunner.query(`
            ALTER TABLE "products" DROP CONSTRAINT "FK_6dc43b3c8cbde659f3cf9765198"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_refund_policy" DROP CONSTRAINT "FK_730d0e87f5481ceb3cbb7b00a42"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_refund_policy" DROP CONSTRAINT "FK_674605afa363bcb5da86a768ee2"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_refund_policy" DROP CONSTRAINT "FK_04867ac1d48af9c4e72ae1c967e"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_referrals" DROP CONSTRAINT "FK_27d166edd89dc5f86eaff75ce5f"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_referrals" DROP CONSTRAINT "FK_c09a95bffa6559e7db1e9548cf5"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_referrals" DROP CONSTRAINT "FK_b29f37e6354ea4eec7745588836"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_referrals" DROP CONSTRAINT "FK_53de1019d64a737d392cc647b68"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_schedule" DROP CONSTRAINT "FK_0a9812942542b75d849d915e716"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_schedule" DROP CONSTRAINT "FK_560e979d035a4e05e4f568167b4"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_schedule" DROP CONSTRAINT "FK_273157c07e2a92310b4a13b9947"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_custom_prices" DROP CONSTRAINT "FK_ade1363fca4505ad29e2e23755b"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_custom_prices" DROP CONSTRAINT "FK_3c4f64b0efb6b9c24881d5e9d7a"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_custom_prices" DROP CONSTRAINT "FK_c8a09089ed0ea23628f57b1f154"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_custom_prices" DROP CONSTRAINT "FK_d7d0475f49cf53c0398ff51c694"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_price_options" DROP CONSTRAINT "FK_6d30d1b37c234ba19bf8a58eace"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_price_options" DROP CONSTRAINT "FK_c1e690ecbbe58de680596e381ee"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_price_options" DROP CONSTRAINT "FK_78bce53c029a4dfd3128197bb9e"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_reviews" DROP CONSTRAINT "FK_82d6cbfb203868fc18417d238d0"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_reviews" DROP CONSTRAINT "FK_26354d574280cc5b56f3a2d19ae"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_reviews" DROP CONSTRAINT "FK_1d3fbb451c2b63d0a763f3ff5b1"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_reviews" DROP CONSTRAINT "FK_8306941b81cb5be7d521bdc0834"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_reviews" DROP CONSTRAINT "FK_28db0fbfdf20e5cd77bc324260e"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_reviews" DROP CONSTRAINT "FK_c628a75e6eebd93592235c9a6b2"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_review_ratings" DROP CONSTRAINT "FK_ee240e849052977f3b62b62ee9d"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_review_ratings" DROP CONSTRAINT "FK_01f61f98881c93a9e9de23ffcbc"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_rating_attributes" DROP CONSTRAINT "FK_fb3e31011f15afdc8d31478f2b4"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_rating_attributes" DROP CONSTRAINT "FK_1c01fab24ab5b7a80e866c3d31d"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_rating_stats" DROP CONSTRAINT "FK_df81139d2bacff3ced103d6e195"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_rating_stats" DROP CONSTRAINT "FK_3b7d4f4ba31397c662bb1edb7a7"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_docs" DROP CONSTRAINT "FK_7baeff00cd78794529240228239"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_docs" DROP CONSTRAINT "FK_e625852bef1e49773aa0463660e"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_docs" DROP CONSTRAINT "FK_ce5e711e363c5c895569cf139aa"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_info_sections" DROP CONSTRAINT "FK_ce7248d5d38f0333de958f6409a"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_info_sections" DROP CONSTRAINT "FK_5b20ff7d8c7ca4d358838cfcf03"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_info_sections" DROP CONSTRAINT "FK_45e8664d077043fa768fb397d50"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_images" DROP CONSTRAINT "FK_4f166bb8c2bfcef2498d97b4068"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_images" DROP CONSTRAINT "FK_6ce378e0ca0fc25eb2f09a36cfe"
        `);
        await queryRunner.query(`
            ALTER TABLE "product_images" DROP CONSTRAINT "FK_ccf049415360d2cea19b287747f"
        `);
        await queryRunner.query(`
            ALTER TABLE "categories" DROP CONSTRAINT "FK_efb894e9c89aca38fc7f1c0287a"
        `);
        await queryRunner.query(`
            ALTER TABLE "categories" DROP CONSTRAINT "FK_acec5b500772f0e638240f70874"
        `);
        await queryRunner.query(`
            ALTER TABLE "category_images" DROP CONSTRAINT "FK_59ed1b18d3a243accc6d0003ac4"
        `);
        await queryRunner.query(`
            ALTER TABLE "category_images" DROP CONSTRAINT "FK_888927eecc4c95cd28117388661"
        `);
        await queryRunner.query(`
            ALTER TABLE "category_images" DROP CONSTRAINT "FK_9d8a7157f65312afb19476fd035"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_verification" DROP CONSTRAINT "FK_3d40c1993bffba775f0ffad0cae"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_addresses" DROP CONSTRAINT "FK_7a5100ce0548ef27a6f1533a5ce"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_addresses" DROP CONSTRAINT "FK_89c600514959bb34129d904d37a"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_addresses" DROP CONSTRAINT "FK_989d4d2a7148a2315a69135337a"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_reviews" DROP CONSTRAINT "FK_88d08ddf84bcc888df96f35f704"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_reviews" DROP CONSTRAINT "FK_743cfee6046bb53196a1c61929c"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_reviews" DROP CONSTRAINT "FK_45b284f6ff4be100a25480f154a"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_reviews" DROP CONSTRAINT "FK_536d4afd73c6245e467dd5a7d1b"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_reviews" DROP CONSTRAINT "FK_b0ab7ec6d1da6a2b5dce6fbb2ec"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_review_ratings" DROP CONSTRAINT "FK_6e1ce7bdd205f592f4891a1d6bd"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_review_ratings" DROP CONSTRAINT "FK_06904389ee393c1e3fe56e27097"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_rating_attributes" DROP CONSTRAINT "FK_63031d8e37b91b7e14a7aca46ad"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_rating_attributes" DROP CONSTRAINT "FK_8c7b0756f8b705c84e0ea6a8365"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_rating_stats" DROP CONSTRAINT "FK_9e768a6aa98e050ab4edc06a93a"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_rating_stats" DROP CONSTRAINT "FK_335e21c004f112a4d47038c771e"
        `);
        await queryRunner.query(`
            ALTER TABLE "users" DROP CONSTRAINT "FK_80e310e761f458f272c20ea6add"
        `);
        await queryRunner.query(`
            ALTER TABLE "users" DROP CONSTRAINT "FK_1bbd34899b8e74ef2a7f3212806"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_details" DROP CONSTRAINT "FK_ef1a1915f99bcf7a87049f74494"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_details" DROP CONSTRAINT "FK_260a5c3193cb0f1dc9c90b2245a"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_details" DROP CONSTRAINT "FK_45716ff38fa629d64cbd0195352"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_role_companies" DROP CONSTRAINT "FK_91ce7f02f0a96806b636b4dd403"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_role_companies" DROP CONSTRAINT "FK_9ca0b3d3c1dcd9aa78959f7e013"
        `);
        await queryRunner.query(`
            ALTER TABLE "user_role_companies" DROP CONSTRAINT "FK_6af9b4d4122e41a597ad8d39c07"
        `);
        await queryRunner.query(`
            ALTER TABLE "companies" DROP CONSTRAINT "FK_39303c6d725941d35191290fc68"
        `);
        await queryRunner.query(`
            ALTER TABLE "companies" DROP CONSTRAINT "FK_747580cfe76ebd751cbcd72b181"
        `);
        await queryRunner.query(`
            ALTER TABLE "company_verification" DROP CONSTRAINT "FK_c4c1d61aa6468554c7920a5d9de"
        `);
        await queryRunner.query(`
            ALTER TABLE "company_addresses" DROP CONSTRAINT "FK_12b2775ccaf8767e3232378aac2"
        `);
        await queryRunner.query(`
            ALTER TABLE "company_addresses" DROP CONSTRAINT "FK_bbddb67fac8d15df3bda98a981d"
        `);
        await queryRunner.query(`
            ALTER TABLE "company_addresses" DROP CONSTRAINT "FK_32376f17662025b5b21c6c35a4f"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_e47583dc59b3ffc4e4246c12a0"
        `);
        await queryRunner.query(`
            DROP TABLE "concierge_request_history"
        `);
        await queryRunner.query(`
            DROP TABLE "concierge_requests"
        `);
        await queryRunner.query(`
            DROP TABLE "phone_verifications"
        `);
        await queryRunner.query(`
            DROP TABLE "schedular_process"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_81785e13ad626ca75bdb384722"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_ee1fa895220a4a04bb6a3abf84"
        `);
        await queryRunner.query(`
            DROP TABLE "hero_sections"
        `);
        await queryRunner.query(`
            DROP TABLE "hero_section_images"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_3aba27cc7a5f77e843c12da2b8"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_572194a98d7ba508a1a7044272"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_waitlist"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_8450d5e4817458476c66995987"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_92376e1f721dfedda6e127237e"
        `);
        await queryRunner.query(`
            DROP TABLE "training_waitlist"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_dd2890ce18a045993bf857d168"
        `);
        await queryRunner.query(`
            DROP TABLE "bank_verifications"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_821efd86337a4e1a4208fd4f08"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_539c61007e4ef70fcdd13cf56c"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_93be216113d6dcbf50fe025af9"
        `);
        await queryRunner.query(`
            DROP TABLE "payouts"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_42385e42f092f26bd38df54971"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_d8f8d3788694e1b3f96c42c36f"
        `);
        await queryRunner.query(`
            DROP TABLE "invoices"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_3f21e4e23c9369110c4f634997"
        `);
        await queryRunner.query(`
            DROP TABLE "invoice_totals"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_dc991d555664682cfe892eea2c"
        `);
        await queryRunner.query(`
            DROP TABLE "invoice_items"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_347052e6fb2a83ced790940ce4"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_519a208830066f3f7999b75631"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_79e695ddb64f5784eb2e001719"
        `);
        await queryRunner.query(`
            DROP TABLE "refunds"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_7d54baba37f9a3e4a7227180f5"
        `);
        await queryRunner.query(`
            DROP TABLE "refund_totals"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_066a7fa3eb766591653f587d39"
        `);
        await queryRunner.query(`
            DROP TABLE "refund_requests"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_b56e2ec03b35a7caaaffe10024"
        `);
        await queryRunner.query(`
            DROP TABLE "refund_request_history"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_4c1acbe8ce17d9ef7fabb641c7"
        `);
        await queryRunner.query(`
            DROP TABLE "refund_history"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_3e8ecdec907bbf6d4cceb3ab2a"
        `);
        await queryRunner.query(`
            DROP TABLE "order_history"
        `);
        await queryRunner.query(`
            DROP TABLE "orders"
        `);
        await queryRunner.query(`
            DROP TABLE "business_industries"
        `);
        await queryRunner.query(`
            DROP TABLE "tax_slabs"
        `);
        await queryRunner.query(`
            DROP TABLE "booking_status"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_ed0845452e48aac17fd5c4af9a"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_f08e3c2eb4dfb37ae3acb3c4d5"
        `);
        await queryRunner.query(`
            DROP TABLE "booking_history"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_0851d919c5d75881b689724bae"
        `);
        await queryRunner.query(`
            DROP TABLE "booking_experience_option"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_6876babb160196e6016ad1b319"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_a5bd4cd784762ab990fbded695"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_f13b42f09d4ba948869f76bf6b"
        `);
        await queryRunner.query(`
            DROP TABLE "booking_experience_schedule"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_4b764abafac0eb9a52cb06d013"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_49b9f34ac2e43a9972123090c3"
        `);
        await queryRunner.query(`
            DROP TABLE "product_wishlist"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_84168a5f562072cc602bc6ac82"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_72dbd3365e2977161f9dec96b1"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_64cd97487c5c42806458ab5520"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_cb3960d9aecf1d4f6384fc74a6"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_12899d1ffe863f6193a4e249b6"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_44607e13eb7d1b0aaf199e5a75"
        `);
        await queryRunner.query(`
            DROP TABLE "bookings"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_a0334057be4e192050595672b1"
        `);
        await queryRunner.query(`
            DROP TABLE "booking_refund_policy"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_753836b667e1900dcc62c0304e"
        `);
        await queryRunner.query(`
            DROP TABLE "booking_totals"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_7e3866eb49cf67b4bacb596e3c"
        `);
        await queryRunner.query(`
            DROP TABLE "booking_training_option"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_ad14df2c041204a692ed51f8f1"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_845f1e61859051b9a8388663dc"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_966c044126b06bf5390b9ad995"
        `);
        await queryRunner.query(`
            DROP TABLE "booking_training_schedule"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_f3aefcb7cf87b640f3fe8af33e"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_a64abb007b0d9065ee203560f9"
        `);
        await queryRunner.query(`
            DROP TABLE "product_booking_schedule"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_df32a7223345502735f29a82c4"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_status_history"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_23ec6623af32372fde96fd5a72"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_price_options"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_bc59c5abd45674bcf7f5e865e0"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_b79e91ce656aeaf481850509f8"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_custom_prices"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_9dadc447d1b718247f427b9874"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_f387fc5bcaf740d602629c7fe2"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_bd79a8fcddb62b0345904594ec"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_ea2dc3886296e9a3d3de96820c"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_custom_slots"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_82e1f2f063c333ca60e8755fb5"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_schedule"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_b20c40e2728958969cfc47cae9"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_3d296298ab3c8fd74e1ed6f08d"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_7e664ef4634c25c6e5a6a2faad"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_slot_options"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_ff4b38cc97f906f4c80af7d9b6"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_79f16169085411340c6c072be8"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_wishlist"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_13109601470eeaa7549a00d537"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_2eaa2548147ed186b5250eff00"
        `);
        await queryRunner.query(`
            DROP TABLE "experiences"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_256d5e4c594294acb556447ae0"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_refund_policy"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_54da660fa88e41ed37cf25f081"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_8365a12027251391a37e8e12ab"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_referrals"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_71b87b314e73cb99b2eccc2d83"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_2c48047279b6bfaebd39597cfc"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_815055590821a895d1e6c38e51"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_a0d1d4b508a9e895475ed16759"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_b9e579d99397dc29b4d02929ba"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_reviews"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_review_ratings"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_rating_attributes"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_62d4b03152dbd9a534096b31e2"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_7e57124c00faaffbea7a79cab4"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_rating_stats"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_2c914491799d897fc0bbe8b79d"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_locations"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_d8fc05da50c6d18a96ab1e661b"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_docs"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_9936434bd1993f782b74f20f0b"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_info_sections"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_d66b47af0e0436237b421bea8c"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_images"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_15d8bd82c0632a5321c5e6d2b1"
        `);
        await queryRunner.query(`
            DROP TABLE "training_status_history"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_af8a3d82c98963b6a4f392c27a"
        `);
        await queryRunner.query(`
            DROP TABLE "training_schedule"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_d354690624c2cfa02dc68936e5"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_fe76e6dd8705b0ca4c6c5206a8"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_7e2cf86409f802186bb53f3ed2"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_6bdc6cacb2d8b3de9668283b57"
        `);
        await queryRunner.query(`
            DROP TABLE "training_custom_slots"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_5261491ef57ffb992ef027d742"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_3609a6a748913b81d1eaa941bd"
        `);
        await queryRunner.query(`
            DROP TABLE "training_custom_prices"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_297fc61205fb532cbd25c817ab"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_388cd5b3b426399960e46a85ec"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_cc9caffd6ccdb058796a62c384"
        `);
        await queryRunner.query(`
            DROP TABLE "training_slot_options"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_29b712a84a366034475d5a4cad"
        `);
        await queryRunner.query(`
            DROP TABLE "training_price_options"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_500c195b88668685af5e510e8a"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_d7cf35dd78a6e3e676d97e1408"
        `);
        await queryRunner.query(`
            DROP TABLE "training_wishlist"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_3f3f88890b5286bf53f9e3fb6b"
        `);
        await queryRunner.query(`
            DROP TABLE "faq"
        `);
        await queryRunner.query(`
            DROP TABLE "faq_categories"
        `);
        await queryRunner.query(`
            DROP TABLE "support_requests"
        `);
        await queryRunner.query(`
            DROP TABLE "referral_history"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_14a3f07ce47b9e4f0ecc23ac55"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_528c04a4379107f5a96b3d2f19"
        `);
        await queryRunner.query(`
            DROP TABLE "vendor_requests"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_9e93d1e4246632fb33fe00f59b"
        `);
        await queryRunner.query(`
            DROP TABLE "experience_certificate_options"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_6625b28eccde3b23f0af6fdd53"
        `);
        await queryRunner.query(`
            DROP TABLE "training_certificate_options"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_6ec01ab63c4b9dd52ba6f22c37"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_15b5414d7db4683f1654b3ff0a"
        `);
        await queryRunner.query(`
            DROP TABLE "trainings"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_b0b27f671ca9018f1f2a34b6f8"
        `);
        await queryRunner.query(`
            DROP TABLE "training_refund_policy"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_9cefe12fa823edf1121b4b5a4a"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_ad51ec2634da97d82a7bb75041"
        `);
        await queryRunner.query(`
            DROP TABLE "training_referrals"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_e842f86a596348a4abec6d953a"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_756fdaa6a25fe53d1452a6bd42"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_0f811822559fb32403d0f6f989"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_aad9d84d980a9d126e4b6a6564"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_50852e62196afc5ed8f77c436d"
        `);
        await queryRunner.query(`
            DROP TABLE "training_reviews"
        `);
        await queryRunner.query(`
            DROP TABLE "training_review_ratings"
        `);
        await queryRunner.query(`
            DROP TABLE "training_rating_attributes"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_add1beaeb87876d7a11c0a13f6"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_c38d1cb347867330b2aaf02620"
        `);
        await queryRunner.query(`
            DROP TABLE "training_rating_stats"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_e0e3cec799945105ab4d302fb0"
        `);
        await queryRunner.query(`
            DROP TABLE "training_locations"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_85f8a98ff8db1eabd8bde60141"
        `);
        await queryRunner.query(`
            DROP TABLE "training_docs"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_ffe3369bece3a480d37ee66905"
        `);
        await queryRunner.query(`
            DROP TABLE "training_info_sections"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_e9f0a2a3ffeb5de8e5fb0e9a8a"
        `);
        await queryRunner.query(`
            DROP TABLE "training_images"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_529786c23a097d1983bda57022"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_88f90b1b9c635c14271e509cec"
        `);
        await queryRunner.query(`
            DROP TABLE "certificates"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_7e565bb04022376bf27ad10fc0"
        `);
        await queryRunner.query(`
            DROP TABLE "company_bank_accounts"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_50edce2ca98cee788f870831da"
        `);
        await queryRunner.query(`
            DROP TABLE "company_contacts"
        `);
        await queryRunner.query(`
            DROP TABLE "service_locations"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_0803a02a8bf9997c8a5192da74"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_edc39bbee91705bb35b45d3dbc"
        `);
        await queryRunner.query(`
            DROP TABLE "product_service_locations"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_9a5f6868c96e0069e699f33e12"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_b417f1726f6ccafb18730adffb"
        `);
        await queryRunner.query(`
            DROP TABLE "products"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_730d0e87f5481ceb3cbb7b00a4"
        `);
        await queryRunner.query(`
            DROP TABLE "product_refund_policy"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_27d166edd89dc5f86eaff75ce5"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_c09a95bffa6559e7db1e9548cf"
        `);
        await queryRunner.query(`
            DROP TABLE "product_referrals"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_0a9812942542b75d849d915e71"
        `);
        await queryRunner.query(`
            DROP TABLE "product_schedule"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_ade1363fca4505ad29e2e23755"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_3c4f64b0efb6b9c24881d5e9d7"
        `);
        await queryRunner.query(`
            DROP TABLE "product_custom_prices"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_6d30d1b37c234ba19bf8a58eac"
        `);
        await queryRunner.query(`
            DROP TABLE "product_price_options"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_82d6cbfb203868fc18417d238d"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_26354d574280cc5b56f3a2d19a"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_1d3fbb451c2b63d0a763f3ff5b"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_8306941b81cb5be7d521bdc083"
        `);
        await queryRunner.query(`
            DROP TABLE "product_reviews"
        `);
        await queryRunner.query(`
            DROP TABLE "product_review_ratings"
        `);
        await queryRunner.query(`
            DROP TABLE "product_rating_attributes"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_df81139d2bacff3ced103d6e19"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_3b7d4f4ba31397c662bb1edb7a"
        `);
        await queryRunner.query(`
            DROP TABLE "product_rating_stats"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_7baeff00cd7879452924022823"
        `);
        await queryRunner.query(`
            DROP TABLE "product_docs"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_ce7248d5d38f0333de958f6409"
        `);
        await queryRunner.query(`
            DROP TABLE "product_info_sections"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_4f166bb8c2bfcef2498d97b406"
        `);
        await queryRunner.query(`
            DROP TABLE "product_images"
        `);
        await queryRunner.query(`
            DROP TABLE "categories"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_59ed1b18d3a243accc6d0003ac"
        `);
        await queryRunner.query(`
            DROP TABLE "category_images"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_3d40c1993bffba775f0ffad0ca"
        `);
        await queryRunner.query(`
            DROP TABLE "user_verification"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_7a5100ce0548ef27a6f1533a5c"
        `);
        await queryRunner.query(`
            DROP TABLE "user_addresses"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_88d08ddf84bcc888df96f35f70"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_743cfee6046bb53196a1c61929"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_45b284f6ff4be100a25480f154"
        `);
        await queryRunner.query(`
            DROP TABLE "user_reviews"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_6e1ce7bdd205f592f4891a1d6b"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_06904389ee393c1e3fe56e2709"
        `);
        await queryRunner.query(`
            DROP TABLE "user_review_ratings"
        `);
        await queryRunner.query(`
            DROP TABLE "user_rating_attributes"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_9e768a6aa98e050ab4edc06a93"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_335e21c004f112a4d47038c771"
        `);
        await queryRunner.query(`
            DROP TABLE "user_rating_stats"
        `);
        await queryRunner.query(`
            DROP TABLE "users"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_ef1a1915f99bcf7a87049f7449"
        `);
        await queryRunner.query(`
            DROP TABLE "user_details"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_28c04901a3c8244b556146ba14"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_91ce7f02f0a96806b636b4dd40"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_9ca0b3d3c1dcd9aa78959f7e01"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_6af9b4d4122e41a597ad8d39c0"
        `);
        await queryRunner.query(`
            DROP TABLE "user_role_companies"
        `);
        await queryRunner.query(`
            DROP TABLE "companies"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_c4c1d61aa6468554c7920a5d9d"
        `);
        await queryRunner.query(`
            DROP TABLE "company_verification"
        `);
        await queryRunner.query(`
            DROP INDEX "public"."IDX_12b2775ccaf8767e3232378aac"
        `);
        await queryRunner.query(`
            DROP TABLE "company_addresses"
        `);
        await queryRunner.query(`
            DROP TABLE "roles"
        `);
    }

}
