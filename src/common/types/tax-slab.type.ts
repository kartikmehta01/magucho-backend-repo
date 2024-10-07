export enum TaxSlabType {
  GEN_EXEMPT = 'General Exempt',
  GEN_MINIMUM = 'General Mininum',
  GEN_SPECIAL = 'General Special',
  GEN_SUPERREDUCED = 'General Super-Reduced',
  GEN_REDUCED = 'General Reduced',
  GEN_STANDARD = 'General Standard',
  GEN_PEAK = 'General Peak',
}

export enum TaxType {
  CGST = 'CGST',
  SGST = 'SGST',
  IGST = 'IGST',
  UTGST = 'UTGST',
}

export function calculateTaxType(billFromState: string, billToState: string) {
  if (billFromState.toLowerCase() === billToState.toLowerCase()) {
    return [TaxType.CGST, TaxType.SGST];
  }
  return [TaxType.IGST];
}
