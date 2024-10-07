import { Tables } from 'src/database/tables.enum';
import { ViewColumn, ViewEntity } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { FloatTransformer } from '../../../common/types/float.transformer';
import { TransactionType } from '../../../common/types/transaction.type';
import { BookingTotalDto } from 'src/modules/booking/dtos/booking-total.dto';

@ViewEntity({
  name: Tables.TransactionView,
  expression: `
  SELECT
  "booking"."id" AS "id",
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
  CONCAT("user"."first_name",' ',"user"."last_name") AS "user_full_name",
  ("payout"."id" is NOT Null AND "payout"."status" = 'PROCESSED') as "is_settled",
  json_agg(json_build_object(
    'id', "booking_total"."id",
    'bookingId', "booking_total"."booking_id",
    'type', "booking_total"."type",
    'description', "booking_total"."description",
    'rate', "booking_total"."rate",
    'amount', "booking_total"."amount",
    'billerId', "booking_total"."biller_id"
  ))::jsonb AS "booking_totals",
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
  

FROM
  "bookings" "booking"
LEFT JOIN
  "payouts" "payout"
  ON "booking"."payout_id" = "payout"."id"
LEFT JOIN
  "booking_totals" "booking_total"
  ON "booking"."id" = "booking_total"."booking_id"
JOIN 
  "users" "user"
  ON "booking"."user_id" = "user"."id"
WHERE 
  "booking"."deleted_at" IS NULL
  AND "booking"."status" IN ('COMPLETED', 'CANCELLED', 'REFUNDED','CONFIRMED','NO_SHOW','STARTED')
GROUP BY
  "booking"."id",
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

SELECT
  "refund"."id" AS "id",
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
  CONCAT("user"."first_name",' ',"user"."last_name") AS "user_full_name",
  ("payout"."id" is NOT Null AND "payout"."status" = 'PROCESSED') as "is_settled",
  json_agg(json_build_object(
    'id', "refund_total"."id",
    'refundId', "refund_total"."refund_id",
    'type', "refund_total"."type",
    'description', "refund_total"."description",
    'rate', "refund_total"."rate",
    'amount', "refund_total"."amount",
    'billerId', "refund_total"."biller_id"
  ))::jsonb AS "booking_totals",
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

FROM
  "refunds" "refund"
LEFT JOIN
  "bookings" "booking"
  ON "refund"."booking_id" = "booking"."id"
LEFT JOIN
  "refund_totals" "refund_total"
  ON "refund"."id" = "refund_total"."refund_id"
LEFT JOIN
  "payouts" "payout"
  ON "refund"."payout_id" = "payout"."id"
JOIN 
  "users" "user"
  ON "booking"."user_id" = "user"."id"
WHERE 
  "refund"."deleted_at" IS NULL
  AND "refund"."status" = 'PROCESSED'
GROUP BY
  "refund"."id",
  "booking"."invoice_date",
  "booking"."asset_name",
  "booking"."company_id",
  "booking"."booking_number",
  "booking"."billing_first_name",
  "booking"."billing_last_name",
  "user"."first_name",
  "user"."last_name",
  "payout"."id"

    `,
})
export class TransactionView {
  @AutoMap()
  @ViewColumn()
  id: string;

  @AutoMap()
  @ViewColumn()
  createdAt: Date;

  @AutoMap()
  @ViewColumn()
  transactionType: TransactionType;

  @AutoMap()
  @ViewColumn()
  availableOn: Date;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  total: number; // subtotal + tax amount

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  netPgFee: number; // net pgfee --> -ve --> pgFee + pgFee tax

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  netCommission: number; // net commission --> -ve --> commission + commission tax

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  netTaxes: number; // total tax amount

  //   TODO: Calculate this in Dto
  //   @AutoMap()
  //   @ViewColumn()
  //   grossTotal: number; // final total to be paid out

  //   TODO: This must be exact amount to be paid out --> Payout amount as mentioned in transaction tracker
  //   including tcs,tds,subtotal,tax,pgfee,commission

  //   Payout amount = subtotal + tax(only if gst) - commission(inc. tax) - pgfee(exc. tax) - tcs - tds
  //                 = total - netCommission - only pgFee - tcs(1% of subtotal) - tds(1% of due amount)

  //   Vendor Due amount = subtotal + tax(only if gst) - netCommission - only pgFee - tcs(1% of subtotal)

  //   Vendor Due amount is the exact amount to be shown instead of grossTotal

  //   Platform Due amount = tax(only if vendor does not have gst) + netCommission + tcs(1% of subtotal) - pgFeeTax

  //   Payment Gateway Due amount = pgFee + pgFeeTax

  @AutoMap()
  @ViewColumn()
  description: string;

  @AutoMap()
  @ViewColumn()
  companyId: string;

  @AutoMap()
  @ViewColumn()
  payoutId: string;

  @AutoMap()
  @ViewColumn()
  payoutNumber: string;

  @AutoMap()
  @ViewColumn()
  bookingNumber: string;

  @AutoMap()
  @ViewColumn()
  billingFirstName: string;

  @AutoMap()
  @ViewColumn()
  billingLastName: string;

  @AutoMap()
  @ViewColumn()
  userFullName: string;

  @AutoMap()
  @ViewColumn()
  isSettled: boolean;

  @AutoMap()
  @ViewColumn()
  bookingTotals: BookingTotalDto[];

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  subTotal: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  commission: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  commissionTax: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  pgFee: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  pgFeeTax: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  tcs: number;
}
