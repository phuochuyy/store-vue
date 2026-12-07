import { describe, expect, it } from 'vitest'
import { formatPrice } from '@/utils/format'

describe('formatPrice', () => {
  it.each([
    [0, '0 VND'],
    [199000, '199,000 VND'],
    [24990000, '24,990,000 VND'],
  ])('formats %i as %s', (price, expected) => {
    expect(formatPrice(price)).toBe(expected)
  })
})
