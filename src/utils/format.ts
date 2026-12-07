const priceFormatter = new Intl.NumberFormat('en-US')

/** Formats a VND amount, e.g. 24990000 → "24,990,000 VND". */
export function formatPrice(price: number): string {
  return `${priceFormatter.format(price)} VND`
}
