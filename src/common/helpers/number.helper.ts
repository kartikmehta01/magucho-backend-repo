// Function to convert percentage to rate
export function percentageToRate(percentage: number): number {
  return percentage / 100;
}

// Function to convert rate to percentage
export function rateToPercentage(rate: number): number {
  return parseFloat((rate * 100).toFixed(2));
}

// Function to Fix decimal number
export function fixDecimalNumber(number: number, digits: number): number {
  return parseFloat(number.toFixed(digits));
}

// Function to Remove ₹ Rupee Symbol from string and convert to number
export function removeRupeeSymbol(value: string): number {
  return parseFloat(value.replace('₹', ''));
}
