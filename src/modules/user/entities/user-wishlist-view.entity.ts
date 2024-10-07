import { Tables } from 'src/database/tables.enum';
import { ViewColumn, ViewEntity } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { DateRangeTransformer } from '../../../common/types/date-range';
import { Range } from 'pg-range';
import { Location } from '../../../common/dtos/location.dto';
import { FloatTransformer } from '../../../common/types/float.transformer';

@ViewEntity({
  name: Tables.UserWishlistView,
  expression: `
  SELECT
    "product_wishlist"."user_id" AS "user_id",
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
FROM
    "product_wishlist" "product_wishlist"
LEFT JOIN
    "products" "product"
    ON "product_wishlist"."product_id" = "product"."id" 
LEFT JOIN
    "categories" "category"
    ON "product"."category_id" = "category"."id"
LEFT JOIN
    "companies" "company"
    ON "product"."company_id" = "company"."id"
WHERE "product"."status" = 'PUBLISHED'

UNION

SELECT
    "experience_wishlist"."user_id" AS "user_id",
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
        'name', "experience_location"."name",
        'address', "experience_location"."address",
        'lat', "experience_location"."lat",
        'long', "experience_location"."long",
        'city', "experience_location"."city",
        'state', "experience_location"."state"
    ) AS "primary_location"

FROM
    "experience_wishlist" "experience_wishlist"
LEFT JOIN
    "experiences" "experience"
    ON "experience_wishlist"."experience_id" = "experience"."id" 
LEFT JOIN
    "categories" "category"
    ON "experience"."category_id" = "category"."id"
LEFT JOIN
    "companies" "company"
    ON "experience"."company_id" = "company"."id"
LEFT JOIN
    "experience_locations" "experience_location"
    ON "experience"."id" = "experience_location"."experience_id"
WHERE "experience"."status" = 'PUBLISHED'

UNION

SELECT
    "training_wishlist"."user_id" AS "user_id",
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
        'name', "training_location"."name",
        'address', "training_location"."address",
        'lat', "training_location"."lat",
        'long', "training_location"."long",
        'city', "training_location"."city",
        'state', "training_location"."state"
    ) AS "primary_location"
FROM
    "training_wishlist" "training_wishlist"
LEFT JOIN
    "trainings" "training"
    ON "training_wishlist"."training_id" = "training"."id"
LEFT JOIN
    "categories" "category"
    ON "training"."category_id" = "category"."id"
LEFT JOIN
    "companies" "company"
    ON "training"."company_id" = "company"."id"
LEFT JOIN
    "training_locations" "training_location"
    ON "training"."id" = "training_location"."training_id"
WHERE "training"."status" = 'PUBLISHED'

    `,
})
export class UserWishlistView {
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
  name: string;

  @AutoMap()
  @ViewColumn()
  slug: string;

  @AutoMap()
  @ViewColumn()
  shortDescription: string;

  @AutoMap()
  @ViewColumn()
  displayPriority: number;

  @AutoMap()
  @ViewColumn()
  categoryId: string;

  @AutoMap()
  @ViewColumn()
  categoryName: string;

  @AutoMap()
  @ViewColumn()
  categorySlug: string;

  @AutoMap()
  @ViewColumn()
  primaryImagePublicUrl: string;

  @AutoMap()
  @ViewColumn()
  companyId: string;

  @AutoMap()
  @ViewColumn()
  companyName: string;

  @AutoMap()
  @ViewColumn()
  companyLogo: string;

  @AutoMap()
  @ViewColumn()
  companySlug: string;

  @AutoMap()
  @ViewColumn()
  tags: string[];

  @AutoMap()
  @ViewColumn()
  bookingPrice: number;

  @AutoMap()
  @ViewColumn({ transformer: DateRangeTransformer })
  dateRange: Range<Date>;

  @AutoMap()
  @ViewColumn()
  quantity: number;

  @AutoMap()
  @ViewColumn()
  primaryLocation: Location;

  @AutoMap()
  @ViewColumn()
  ratingsCount: number;

  //   @AutoMap()
  //   @ViewColumn()
  //   ratingsSum: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  avgRating: number;
}
