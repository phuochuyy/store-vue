const priceFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

/** Formats a VND amount the Vietnamese way, e.g. 24990000 → "24.990.000 ₫". */
export function formatPrice(price: number): string {
  return priceFormatter.format(price)
}
