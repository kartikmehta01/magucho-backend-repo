export enum InvoiceType {
  PAYOUT = 'PAYOUT',
  BOOKING = 'BOOKING',
}

export enum InvoiceItemType {
  BOOKING = 'BOOKING',
  REFUND = 'REFUND',
}

export enum InvoiceTotalType {
  COMMISSION = 'COMMISSION',
  TAX = 'TAX',
  PG_FEE = 'PG_FEE',
  TCS = 'TCS',
  TDS = 'TDS',
}
