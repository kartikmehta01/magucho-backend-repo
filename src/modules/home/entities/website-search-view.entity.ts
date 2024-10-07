import { Tables } from 'src/database/tables.enum';
import { ViewColumn, ViewEntity } from 'typeorm';
import { AutoMap } from '@automapper/classes';

@ViewEntity({
  name: Tables.WebsiteSearchView,
  expression: `
  SELECT
    "product"."id" AS "asset_id",
    'product' AS "asset_type",
    "product"."name" AS "name",
    "product"."slug" AS "slug",
    "product"."tags" AS "tags",
    "category"."name" AS "category_name",
    "company"."display_name" AS "company_name"
FROM
    "products" "product"
LEFT JOIN
    "categories" "category"
    ON "product"."category_id" = "category"."id"
LEFT JOIN
    "companies" "company"
    ON "product"."company_id" = "company"."id"
WHERE "product"."status" = 'PUBLISHED' 

UNION

SELECT
    "experience"."id" AS "asset_id",
    'experience' AS "asset_type",
    "experience"."name" AS "name",
    "experience"."slug" AS "slug",
    "experience"."tags" AS "tags",
    "category"."name" AS "category_name",
    "company"."display_name" AS "company_name"
FROM
    "experiences" "experience"
LEFT JOIN
    "categories" "category"
    ON "experience"."category_id" = "category"."id"
LEFT JOIN
    "companies" "company"
    ON "experience"."company_id" = "company"."id"
WHERE "experience"."status" = 'PUBLISHED' 

UNION

SELECT
    "training"."id" AS "asset_id",
    'training' AS "asset_type",
    "training"."name" AS "name",
    "training"."slug" AS "slug",
    "training"."tags" AS "tags",
    "category"."name" AS "category_name",
    "company"."display_name" AS "company_name"
FROM
    "trainings" "training"
LEFT JOIN
    "categories" "category"
    ON "training"."category_id" = "category"."id"
LEFT JOIN
    "companies" "company"
    ON "training"."company_id" = "company"."id"
WHERE "training"."status" = 'PUBLISHED' 
    `,
})
export class WebsiteSearchView {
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
  tags: string[];

  @AutoMap()
  @ViewColumn()
  categoryName: string;

  @AutoMap()
  @ViewColumn()
  companyName: string;
}
