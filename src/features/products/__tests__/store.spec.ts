import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useProductsStore } from '@/features/products/store'
import { fetchProducts } from '@/features/products/api'
import { mockProducts } from '@/features/products/mock-data'
import { makeProduct } from '@/__tests__/fixtures/products'
import { deferred } from '@/__tests__/helpers'
import type { Product } from '@/features/products/types'

vi.mock('@/features/products/api', () => ({ fetchProducts: vi.fn() }))
const fetchMock = vi.mocked(fetchProducts)

describe('products store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    fetchMock.mockReset()
    fetchMock.mockResolvedValue(mockProducts)
  })

  it('starts empty and idle', () => {
    const store = useProductsStore()

    expect(store.products).toEqual([])
    expect(store.loading).toBe(false)
    expect(store.loaded).toBe(false)
    expect(store.error).toBeNull()
  })

  describe('fetchProducts', () => {
    it('sets loading while the request is pending', async () => {
      const request = deferred<Product[]>()
      fetchMock.mockReturnValue(request.promise)
      const store = useProductsStore()

      const pending = store.fetchProducts()
      expect(store.loading).toBe(true)

      request.resolve(mockProducts)
      await pending

      expect(store.loading).toBe(false)
      expect(store.loaded).toBe(true)
      expect(store.products).toEqual(mockProducts)
    })

    it('fetches only once for concurrent callers', async () => {
      const store = useProductsStore()

      await Promise.all([store.fetchProducts(), store.fetchProducts(), store.fetchProducts()])

      expect(fetchMock).toHaveBeenCalledTimes(1)
    })

    it('does not refetch once loaded, unless forced', async () => {
      const store = useProductsStore()
      await store.fetchProducts()
      await store.fetchProducts()
      expect(fetchMock).toHaveBeenCalledTimes(1)

      await store.fetchProducts({ force: true })
      expect(fetchMock).toHaveBeenCalledTimes(2)
    })

    it('records the error and stays retryable on failure', async () => {
      fetchMock.mockRejectedValueOnce(new Error('Network down'))
      const store = useProductsStore()

      await store.fetchProducts()
      expect(store.error).toBe('Network down')
      expect(store.loading).toBe(false)
      expect(store.loaded).toBe(false)
      expect(store.products).toEqual([])

      await store.fetchProducts()
      expect(store.error).toBeNull()
      expect(store.products).toEqual(mockProducts)
    })

    it('uses a generic message for non-Error failures', async () => {
      fetchMock.mockRejectedValueOnce('boom')
      const store = useProductsStore()

      await store.fetchProducts()

      expect(store.error).toBe('Failed to load products')
    })
  })

  describe('getters', () => {
    it('featuredProducts returns at most the first 8 products', () => {
      const store = useProductsStore()
      store.products = Array.from({ length: 10 }, (_, i) => makeProduct({ id: i + 1 }))

      expect(store.featuredProducts.map((p) => p.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    })

    it('dealsProducts keeps only discounts above 20%, capped at 4', () => {
      const store = useProductsStore()
      store.products = [
        makeProduct({ id: 1, discount: 50 }),
        makeProduct({ id: 2, discount: 20 }),
        makeProduct({ id: 3 }),
        makeProduct({ id: 4, discount: 21 }),
        makeProduct({ id: 5, discount: 30 }),
        makeProduct({ id: 6, discount: 40 }),
        makeProduct({ id: 7, discount: 60 }),
      ]

      expect(store.dealsProducts.map((p) => p.id)).toEqual([1, 4, 5, 6])
    })

    it('electronicsProducts keeps only electronics, capped at 4', () => {
      const store = useProductsStore()
      store.products = [
        makeProduct({ id: 1, category: 'electronics' }),
        makeProduct({ id: 2, category: 'clothing' }),
        makeProduct({ id: 3, category: 'electronics' }),
        makeProduct({ id: 4, category: 'electronics' }),
        makeProduct({ id: 5, category: 'electronics' }),
        makeProduct({ id: 6, category: 'electronics' }),
      ]

      expect(store.electronicsProducts.map((p) => p.id)).toEqual([1, 3, 4, 5])
    })
  })

  describe('getProductById', () => {
    it('returns the matching product, or undefined', () => {
      const store = useProductsStore()
      store.products = [makeProduct({ id: 1 }), makeProduct({ id: 2, name: 'Second' })]

      expect(store.getProductById(2)?.name).toBe('Second')
      expect(store.getProductById(999)).toBeUndefined()
    })
  })
})
