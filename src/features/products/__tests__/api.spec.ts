import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchProducts, MOCK_LATENCY_MS } from '@/features/products/api'
import { mockProducts } from '@/features/products/mock-data'

describe('products api', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('resolves with the catalogue after the simulated latency', async () => {
    let result: unknown
    fetchProducts().then((data) => (result = data))

    await vi.advanceTimersByTimeAsync(MOCK_LATENCY_MS - 1)
    expect(result).toBeUndefined()

    await vi.advanceTimersByTimeAsync(1)
    expect(result).toEqual(mockProducts)
  })

  it('returns a copy, so changes cannot leak into the mock catalogue', async () => {
    const pending = fetchProducts()
    await vi.advanceTimersByTimeAsync(MOCK_LATENCY_MS)
    const products = await pending

    products[0]!.name = 'changed'
    expect(mockProducts[0]!.name).not.toBe('changed')
  })
})

describe('mock catalogue', () => {
  it('has unique ids', () => {
    const ids = mockProducts.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has valid prices, stock and ratings', () => {
    for (const p of mockProducts) {
      expect(p.price).toBeGreaterThan(0)
      expect(p.stock).toBeGreaterThanOrEqual(0)
      expect(p.rating).toBeGreaterThanOrEqual(0)
      expect(p.rating).toBeLessThanOrEqual(5)
      if (p.originalPrice !== undefined) expect(p.originalPrice).toBeGreaterThan(p.price)
    }
  })
})
