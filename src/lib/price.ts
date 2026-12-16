/** "LKR 4,500" or "USD 15": the currency code first, so no symbol is ambiguous. */
export function formatPrice(amount: number, currency: string): string {
  return `${currency} ${amount.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}
