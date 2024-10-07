import { Tables } from 'src/database/tables.enum';
import { ViewColumn, ViewEntity } from 'typeorm';
import { AutoMap } from '@automapper/classes';
import { FloatTransformer } from '../../../common/types/float.transformer';
import { TransactionType } from '../../../common/types/transaction.type';
import { BookingTotalDto } from 'src/modules/booking/dtos/booking-total.dto';
import { BookingOptionDto } from 'src/modules/booking/dtos/booking.dto';

@ViewEntity({
  name: Tables.ReportView,
  expression: `

  SELECT
  "booking"."id" AS "id",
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
  CONCAT("user"."first_name",' ',"user"."last_name") AS "user_full_name",
  ("payout"."id" is NOT Null AND "payout"."status" = 'PROCESSED') as "is_settled",
  "tax_slab"."slab" AS "tax_code",
  CASE
    WHEN "booking"."asset_type" = 'training' THEN 
      json_agg(DISTINCT jsonb_build_object(
        'id', "bk_training_option"."id",
        'name', "bk_training_option"."name",
        'quantity', "bk_training_option"."quantity",
        'price', "bk_training_option"."price"
      ))::jsonb
    ELSE
      json_agg(DISTINCT jsonb_build_object(
        'id', "bk_experience_option"."id",
        'name', "bk_experience_option"."name",
        'quantity', "bk_experience_option"."quantity",
        'price', "bk_experience_option"."price"
      ))::jsonb
  END AS "booking_options",
  CASE
    WHEN "booking"."asset_type" = 'training' THEN "bk_training_schedule"."quantity"
    ELSE "bk_experience_schedule"."quantity"
  END AS "quantity",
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
      WHEN "booking_total"."type" = 'TAX' AND "booking_total"."description" = 'CGST' THEN "booking_total"."rate"
      ELSE 0
    END
  ) AS "cgst_rate",
  SUM(
    CASE
      WHEN "booking_total"."type" = 'TAX' AND "booking_total"."description" = 'SGST' THEN "booking_total"."rate"
      ELSE 0
    END
  ) AS "sgst_rate",
  SUM(
    CASE
      WHEN "booking_total"."type" = 'TAX' AND "booking_total"."description" = 'IGST' THEN "booking_total"."rate"
      ELSE 0
    END
  ) AS "igst_rate",
  SUM(
    CASE
      WHEN "booking_total"."type" = 'TAX' AND "booking_total"."description" = 'UTGST' THEN "booking_total"."rate"
      ELSE 0
    END
  ) AS "utgst_rate",
  
  SUM(
    CASE
      WHEN "booking_total"."type" = 'TAX' AND "booking_total"."description" = 'CGST' THEN "booking_total"."amount"
      ELSE 0
    END
  ) AS "cgst_amount",
  SUM(
    CASE
      WHEN "booking_total"."type" = 'TAX' AND "booking_total"."description" = 'SGST' THEN "booking_total"."amount"
      ELSE 0
    END
  ) AS "sgst_amount",
  SUM(
    CASE
      WHEN "booking_total"."type" = 'TAX' AND "booking_total"."description" = 'IGST' THEN "booking_total"."amount"
      ELSE 0
    END
  ) AS "igst_amount",
  SUM(
    CASE
      WHEN "booking_total"."type" = 'TAX' AND "booking_total"."description" = 'UTGST' THEN "booking_total"."amount"
      ELSE 0
    END
  ) AS "utgst_amount",

  SUM(
    CASE
      WHEN "booking_total"."type" = 'SUB_TOTAL' THEN "booking_total"."amount"
      WHEN "booking_total"."type" = 'TAX' AND "company"."gst_number" IS NOT NULL THEN "booking_total"."amount"
      WHEN "booking_total"."type" = 'COMMISSION' THEN -"booking_total"."amount"
      WHEN "booking_total"."type" = 'COMMISSION_TAX' THEN -"booking_total"."amount"
      WHEN "booking_total"."type" = 'PG_FEE' THEN -"booking_total"."amount"
      WHEN "booking_total"."type" = 'TCS' THEN -"booking_total"."amount"
      ELSE 0
    END
  ) AS "vendor_due"
  

FROM
  "bookings" "booking"
LEFT JOIN
  "payouts" "payout"
  ON "booking"."payout_id" = "payout"."id"
LEFT JOIN
  "companies" "company"
  ON "booking"."company_id" = "company"."id"
LEFT JOIN
  "company_addresses" "company_address"
  ON "company"."id" = "company_address"."company_id" AND "company_address"."is_verified" = true
LEFT JOIN
  "booking_totals" "booking_total"
  ON "booking"."id" = "booking_total"."booking_id"
LEFT JOIN
  "trainings" "training"
  ON "booking"."asset_id" = "training"."id" AND "booking"."asset_type" = 'training'
LEFT JOIN
  "booking_training_schedule" "bk_training_schedule"
  ON "booking"."id" = "bk_training_schedule"."booking_id" AND "booking"."asset_type" = 'training'
LEFT JOIN
  "booking_training_option" "bk_training_option"
  ON "booking"."id" = "bk_training_option"."booking_id" AND "booking"."asset_type" = 'training'
LEFT JOIN
  "experiences" "experience"
  ON "booking"."asset_id" = "experience"."id" AND "booking"."asset_type" = 'experience'
LEFT JOIN
  "booking_experience_schedule" "bk_experience_schedule"
  ON "booking"."id" = "bk_experience_schedule"."booking_id" AND "booking"."asset_type" = 'experience'
LEFT JOIN
  "booking_experience_option" "bk_experience_option"
  ON "booking"."id" = "bk_experience_option"."booking_id" AND "booking"."asset_type" = 'experience'
LEFT JOIN
  "tax_slabs" "tax_slab"
  ON "tax_slab"."id" =
    CASE
      WHEN "booking"."asset_type" = 'training' THEN "training"."tax_slab_id"
      ELSE "experience"."tax_slab_id"
    END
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

SELECT
  "refund"."id" AS "id",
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
  CONCAT("user"."first_name",' ',"user"."last_name") AS "user_full_name",
  ("payout"."id" is NOT Null AND "payout"."status" = 'PROCESSED') as "is_settled",
  "tax_slab"."slab" AS "tax_code",
  CASE
    WHEN "booking"."asset_type" = 'training' THEN
      json_agg(DISTINCT jsonb_build_object(
        'id', "bk_training_option"."id",
        'name', "bk_training_option"."name",
        'quantity', "bk_training_option"."quantity",
        'price', "bk_training_option"."price"
      ))::jsonb
    ELSE
      json_agg(DISTINCT jsonb_build_object(
        'id', "bk_experience_option"."id",
        'name', "bk_experience_option"."name",
        'quantity', "bk_experience_option"."quantity",
        'price', "bk_experience_option"."price"
      ))::jsonb
  END AS "booking_options",
  CASE
    WHEN "booking"."asset_type" = 'training' THEN "bk_training_schedule"."quantity"
    ELSE "bk_experience_schedule"."quantity"
  END AS "quantity",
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
      WHEN "refund_total"."type" = 'TAX' AND "refund_total"."description" = 'CGST' THEN "refund_total"."rate"
      ELSE 0
    END
  ) AS "cgst_rate",
  SUM(
    CASE
      WHEN "refund_total"."type" = 'TAX' AND "refund_total"."description" = 'SGST' THEN "refund_total"."rate"
      ELSE 0
    END
  ) AS "sgst_rate",
  SUM(
    CASE
      WHEN "refund_total"."type" = 'TAX' AND "refund_total"."description" = 'IGST' THEN "refund_total"."rate"
      ELSE 0
    END
  ) AS "igst_rate",
  SUM(
    CASE
      WHEN "refund_total"."type" = 'TAX' AND "refund_total"."description" = 'UTGST' THEN "refund_total"."rate"
      ELSE 0
    END
  ) AS "utgst_rate",
  
  SUM(
    CASE
      WHEN "refund_total"."type" = 'TAX' AND "refund_total"."description" = 'CGST' THEN "refund_total"."amount"
      ELSE 0
    END
  ) AS "cgst_amount",
  SUM(
    CASE
      WHEN "refund_total"."type" = 'TAX' AND "refund_total"."description" = 'SGST' THEN "refund_total"."amount"
      ELSE 0
    END
  ) AS "sgst_amount",
  SUM(
    CASE
      WHEN "refund_total"."type" = 'TAX' AND "refund_total"."description" = 'IGST' THEN "refund_total"."amount"
      ELSE 0
    END
  ) AS "igst_amount",
  SUM(
    CASE
      WHEN "refund_total"."type" = 'TAX' AND "refund_total"."description" = 'UTGST' THEN "refund_total"."amount"
      ELSE 0
    END
  ) AS "utgst_amount",

  SUM(
    CASE
      WHEN "refund_total"."type" = 'SUB_TOTAL' THEN "refund_total"."amount"
      WHEN "refund_total"."type" = 'TAX' AND "company"."gst_number" IS NOT NULL THEN "refund_total"."amount"
      WHEN "refund_total"."type" = 'COMMISSION' THEN -"refund_total"."amount"
      WHEN "refund_total"."type" = 'COMMISSION_TAX' THEN -"refund_total"."amount"
      WHEN "refund_total"."type" = 'PG_FEE' THEN -"refund_total"."amount"
      WHEN "refund_total"."type" = 'TCS' THEN -"refund_total"."amount"
      ELSE 0
    END
  ) AS "vendor_due"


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
LEFT JOIN
  "companies" "company"
  ON "booking"."company_id" = "company"."id"
LEFT JOIN
  "company_addresses" "company_address"
  ON "company"."id" = "company_address"."company_id" AND "company_address"."is_verified" = true
LEFT JOIN
  "trainings" "training"
  ON "booking"."asset_id" = "training"."id" AND "booking"."asset_type" = 'training'
LEFT JOIN
  "booking_training_schedule" "bk_training_schedule"
  ON "booking"."id" = "bk_training_schedule"."booking_id" AND "booking"."asset_type" = 'training'
LEFT JOIN
  "booking_training_option" "bk_training_option"
  ON "booking"."id" = "bk_training_option"."booking_id" AND "booking"."asset_type" = 'training'
LEFT JOIN
  "experiences" "experience"
  ON "booking"."asset_id" = "experience"."id" AND "booking"."asset_type" = 'experience'
LEFT JOIN
  "booking_experience_schedule" "bk_experience_schedule"
  ON "booking"."id" = "bk_experience_schedule"."booking_id" AND "booking"."asset_type" = 'experience'
LEFT JOIN
  "booking_experience_option" "bk_experience_option"
  ON "booking"."id" = "bk_experience_option"."booking_id" AND "booking"."asset_type" = 'experience'
LEFT JOIN
  "tax_slabs" "tax_slab"
  ON "tax_slab"."id" =
    CASE
      WHEN "booking"."asset_type" = 'training' THEN "training"."tax_slab_id"
      ELSE "experience"."tax_slab_id"
    END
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

  
    `,
})
export class ReportView {
  @AutoMap()
  @ViewColumn()
  id: string;

  @AutoMap()
  @ViewColumn()
  createdAt: Date;

  @AutoMap()
  @ViewColumn()
  invoiceDate: Date;

  @AutoMap()
  @ViewColumn()
  transactionType: TransactionType;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  total: number; // subtotal + tax amount  --> Invoice Amount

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
  assetType: string;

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
  itemNumber: string;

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
  billingCity: string;

  @AutoMap()
  @ViewColumn()
  billingState: string;

  @AutoMap()
  @ViewColumn()
  billingCountry: string;

  @AutoMap()
  @ViewColumn()
  billingPostalCode: string;

  @AutoMap()
  @ViewColumn()
  companyName: string;

  @AutoMap()
  @ViewColumn()
  companyGstNumber: string;

  @AutoMap()
  @ViewColumn()
  companyPanNumber: string;

  @AutoMap()
  @ViewColumn()
  companyCity: string;

  @AutoMap()
  @ViewColumn()
  companyState: string;

  @AutoMap()
  @ViewColumn()
  companyCountry: string;

  @AutoMap()
  @ViewColumn()
  companyPostalCode: string;

  @AutoMap()
  @ViewColumn()
  isSettled: boolean;

  @AutoMap()
  @ViewColumn()
  taxCode: string;

  @AutoMap()
  @ViewColumn()
  bookingOptions: BookingOptionDto[];

  @AutoMap()
  @ViewColumn()
  quantity: number;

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
  commissionRate: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  commissionTax: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  commissionTaxRate: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  pgFee: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  pgFeeTax: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  pgFeeTaxRate: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  tcs: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  cgstRate: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  sgstRate: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  igstRate: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  utgstRate: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  cgstAmount: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  sgstAmount: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  igstAmount: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  utgstAmount: number;

  @AutoMap()
  @ViewColumn({ transformer: FloatTransformer })
  vendorDue: number;
}
