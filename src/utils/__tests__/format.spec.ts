import { describe, expect, it } from 'vitest'
import { formatPrice } from '@/utils/format'

// Intl puts a no-break space (U+00A0) before the ₫ sign.
const NBSP = ' '

describe('formatPrice', () => {
  it.each([
    [0, `0${NBSP}₫`],
    [199000, `199.000${NBSP}₫`],
    [24990000, `24.990.000${NBSP}₫`],
    [1999.6, `2.000${NBSP}₫`],
  ])('formats %d as %s', (price, expected) => {
    expect(formatPrice(price)).toBe(expected)
  })
})
