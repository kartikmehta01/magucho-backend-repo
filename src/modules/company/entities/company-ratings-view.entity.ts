import { Tables } from 'src/database/tables.enum';
import { ViewColumn, ViewEntity } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { FloatTransformer } from '../../../common/types/float.transformer';

@ViewEntity({
  name: Tables.CompanyRatingsView,
  expression: `
  SELECT
    "product"."company_id" AS "company_id",
    SUM("product"."ratings_sum") AS "ratings_sum",
    SUM("product"."ratings_count") AS "ratings_count"
FROM
    "products" "product"
GROUP BY
    "product"."company_id"

UNION

SELECT
    "experience"."company_id" AS "company_id",
    SUM("experience"."ratings_sum") AS "ratings_sum",
    SUM("experience"."ratings_count") AS "ratings_count"
FROM
    "experiences" "experience"
GROUP BY
    "experience"."company_id"

UNION

SELECT
    "training"."company_id" AS "company_id",
    SUM("training"."ratings_sum") AS "ratings_sum",
    SUM("training"."ratings_count") AS "ratings_count"
FROM
    "trainings" "training"
GROUP BY
    "training"."company_id"


    `,
})
export class CompanyRatingsView {
  @AutoMap()
  @ViewColumn()
  companyId: string;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  ratingsSum: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  ratingsCount: number;
}
