import { describe, expect, it } from 'vitest'
import { http, HttpResponse } from 'msw/http'
import { ValiError } from 'valibot'
import { ApiError } from '@/api/client'
import { fetchProduct, fetchProducts } from '@/features/products/api'
import { DEAL_MIN_DISCOUNT } from '@/features/products/filters'
import { server } from '@/mocks/node'
import { mockProducts } from '@/mocks/data/products'
import { apiUrl } from '@/__tests__/helpers'

describe('fetchProducts', () => {
  it('returns the whole catalogue without filters', async () => {
    await expect(fetchProducts()).resolves.toEqual(mockProducts)
  })

  it('passes filters and limit to the API', async () => {
    const deals = await fetchProducts({ deals: true, limit: 2 })

    expect(deals).toHaveLength(2)
    for (const p of deals) expect(p.discount).toBeGreaterThan(DEAL_MIN_DISCOUNT)
  })

  it('searches without accents and across words', async () => {
    const results = await fetchProducts({ search: 'sony  headphones' })
    expect(results.map((p) => p.id)).toEqual([5])
  })

  it('rejects a response that does not match the schema', async () => {
    server.use(http.get(apiUrl('/products'), () => HttpResponse.json([{ id: 'one' }])))

    await expect(fetchProducts()).rejects.toBeInstanceOf(ValiError)
  })

  it('rejects with the API error on a bad query', async () => {
    await expect(fetchProducts({ search: 'x'.repeat(101) })).rejects.toMatchObject({
      status: 400,
    })
  })
})

describe('fetchProduct', () => {
  it('returns one product', async () => {
    await expect(fetchProduct(2)).resolves.toEqual(mockProducts[1])
  })

  it('rejects with a 404 ApiError for an unknown id', async () => {
    const error = await fetchProduct(999).catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(404)
  })
})
