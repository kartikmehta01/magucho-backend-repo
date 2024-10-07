import { Tables } from 'src/database/tables.enum';
import { ViewColumn, ViewEntity } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { ReferralSourceType } from '../../../common/types/referral-source.type';
import { ReferralRequestStatus } from '../../../common/types/referral-request-status';

@ViewEntity({
  name: Tables.ReferralView,
  expression: `
  SELECT
    "training_referral"."id" AS "id",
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
FROM
    "training_referrals" "training_referral"
LEFT JOIN
    "trainings" "training"
    ON "training_referral"."training_id" = "training"."id"
LEFT JOIN
    "users" "user"
    ON "training_referral"."email" = "user"."email"
WHERE "training_referral"."deleted_at" IS NULL

UNION

SELECT
    "product_referral"."id" AS "id",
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

FROM
    "product_referrals" "product_referral"
LEFT JOIN
    "products" "product"
    ON "product_referral"."product_id" = "product"."id"
LEFT JOIN
    "users" "user"
    ON "product_referral"."email" = "user"."email"
WHERE "product_referral"."deleted_at" IS NULL

UNION

SELECT
    "experience_referral"."id" AS "id",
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
FROM
    "experience_referrals" "experience_referral"
LEFT JOIN
    "experiences" "experience"
    ON "experience_referral"."experience_id" = "experience"."id"
LEFT JOIN
    "users" "user"
    ON "experience_referral"."email" = "user"."email"
WHERE "experience_referral"."deleted_at" IS NULL

    `,
})
export class ReferralView {
  @AutoMap()
  @ViewColumn()
  id: string;

  @AutoMap()
  @ViewColumn()
  userId: string;

  @AutoMap()
  @ViewColumn()
  assetId: string;

  @AutoMap()
  @ViewColumn()
  assetType: string;

  @AutoMap()
  @ViewColumn()
  message: string;

  @AutoMap()
  @ViewColumn()
  source: ReferralSourceType;

  @AutoMap()
  @ViewColumn()
  requestStatus: ReferralRequestStatus;

  @AutoMap()
  @ViewColumn()
  companyId: string;

  @AutoMap()
  @ViewColumn()
  firstName: string;

  @AutoMap()
  @ViewColumn()
  lastName: string;

  @AutoMap()
  @ViewColumn()
  email: string;

  @AutoMap()
  @ViewColumn()
  assetName: string;

  @AutoMap()
  @ViewColumn()
  updatedAt: Date;

  @AutoMap()
  @ViewColumn()
  primaryImagePublicUrl: string;
}
