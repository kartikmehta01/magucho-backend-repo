import { AutoMap } from '@automapper/classes';
import { KeysList } from 'json-2-csv/lib/types';

export class ReportDto {
  @AutoMap()
  id: string;

  @AutoMap()
  transactionDate: string;

  @AutoMap()
  invoiceDate: string;

  @AutoMap()
  transactionType: string;

  @AutoMap()
  total: number; // booking amount + tax amount

  @AutoMap()
  netPgFee: number; // net pgfee --> -ve

  @AutoMap()
  netCommission: number; // net commission --> -ve

  @AutoMap()
  netTaxes: number; // total tax amount

  // @AutoMap()
  // grossTotal: number; // total - net taxes - net pgfee

  @AutoMap()
  description: string;

  @AutoMap()
  assetType: string;

  // @AutoMap()
  // companyId: string;

  // @AutoMap()
  // payoutId: string;

  @AutoMap()
  payoutNumber: string;

  @AutoMap()
  itemNumber: string;

  @AutoMap()
  billingFirstName: string;

  @AutoMap()
  billingLastName: string;

  @AutoMap()
  userFullName: string;

  @AutoMap()
  billingCity: string;

  @AutoMap()
  billingState: string;

  @AutoMap()
  billingCountry: string;

  @AutoMap()
  billingPostalCode: string;

  @AutoMap()
  companyName: string;

  @AutoMap()
  companyGstNumber: string;

  @AutoMap()
  companyPanNumber: string;

  @AutoMap()
  companyCity: string;

  @AutoMap()
  companyState: string;

  @AutoMap()
  companyCountry: string;

  @AutoMap()
  companyPostalCode: string;

  @AutoMap()
  isSettled: boolean;

  @AutoMap()
  taxCode: string;

  @AutoMap()
  quantity: number;

  @AutoMap()
  subTotal: number; // total - tax amount

  @AutoMap()
  commission: number;

  @AutoMap()
  commissionRate: number;

  @AutoMap()
  commissionTax: number;

  @AutoMap()
  commissionTaxRate: number;

  @AutoMap()
  pgFee: number;

  @AutoMap()
  pgFeeTax: number;

  @AutoMap()
  pgFeeTaxRate: number;

  @AutoMap()
  tcs: number;

  @AutoMap()
  cgstRate: number;

  @AutoMap()
  sgstRate: number;

  @AutoMap()
  igstRate: number;

  @AutoMap()
  utgstRate: number;

  @AutoMap()
  cgstAmount: number;

  @AutoMap()
  sgstAmount: number;

  @AutoMap()
  igstAmount: number;

  @AutoMap()
  utgstAmount: number;

  @AutoMap()
  vendorDue: number;
}

export const headerFields: KeysList = [
  { field: 'transactionDate', title: 'Transaction Date' },
  { field: 'invoiceDate', title: 'Invoice Date' },
  { field: 'transactionType', title: 'Transaction Type' },
  { field: 'total', title: 'Total' },
  { field: 'netPgFee', title: 'Net PG Fee' },
  { field: 'netCommission', title: 'Net Commission' },
  { field: 'netTaxes', title: 'Net Taxes' },
  { field: 'description', title: 'Item Description' },
  // { field: 'companyId', title: 'Company ID' },
  // { field: 'payoutId', title: 'Payout ID' },
  { field: 'payoutNumber', title: 'Payout Number' },
  { field: 'itemNumber', title: 'Item Reference Number' },
  { field: 'billingFirstName', title: 'Billing First Name' },
  { field: 'billingLastName', title: 'Billing Last Name' },
  { field: 'userFullName', title: 'User Full Name' },
  { field: 'billingCity', title: 'Billing City' },
  { field: 'billingState', title: 'Billing State' },
  { field: 'billingCountry', title: 'Billing Country' },
  { field: 'billingPostalCode', title: 'Billing Postal Code' },
  { field: 'companyName', title: 'Company Name' },
  { field: 'companyGstNumber', title: 'Company GST Number' },
  { field: 'companyPanNumber', title: 'Company PAN Number' },
  { field: 'companyCity', title: 'Company City' },
  { field: 'companyState', title: 'Company State' },
  { field: 'companyCountry', title: 'Company Country' },
  { field: 'companyPostalCode', title: 'Company Postal Code' },
  { field: 'isSettled', title: 'Is Settled' },
  { field: 'taxCode', title: 'Tax Code' },
  { field: 'quantity', title: 'Quantity' },
  { field: 'subTotal', title: 'Sub Total' },
  { field: 'commission', title: 'Commission' },
  { field: 'commissionRate', title: 'Commission Rate' },
  { field: 'commissionTax', title: 'Commission Tax' },
  { field: 'commissionTaxRate', title: 'Commission Tax Rate' },
  { field: 'pgFee', title: 'PG Fee' },
  { field: 'pgFeeTax', title: 'PG Fee Tax' },
  { field: 'pgFeeTaxRate', title: 'PG Fee Tax Rate' },
  { field: 'tcs', title: 'TCS' },
  { field: 'cgstRate', title: 'CGST Rate' },
  { field: 'sgstRate', title: 'SGST Rate' },
  { field: 'igstRate', title: 'IGST Rate' },
  { field: 'utgstRate', title: 'UTGST Rate' },
  { field: 'cgstAmount', title: 'CGST Amount' },
  { field: 'sgstAmount', title: 'SGST Amount' },
  { field: 'igstAmount', title: 'IGST Amount' },
  { field: 'utgstAmount', title: 'UTGST Amount' },
  { field: 'vendorDue', title: 'Vendor Due' },
];
