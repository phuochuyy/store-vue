import { delay } from 'msw'
import { http, HttpResponse } from 'msw/http'
import * as v from 'valibot'
import { API_BASE_URL } from '@/api/client'
import { filterProducts } from '@/features/products/filters'
import { ProductQuerySchema } from '@/features/products/schemas'
import { mockProducts } from './data/products'

const api = (path: string) => `${API_BASE_URL}${path}`

/**
 * The mock backend. Keep it in step with the real API contract: when the backend exists,
 * these handlers document what the front-end expects from it.
 *
 * `delay()` waits a realistic time in the browser and returns at once in tests.
 */
export const handlers = [
  http.get(api('/products'), async ({ request }) => {
    await delay()
    const params = Object.fromEntries(new URL(request.url).searchParams)
    const result = v.safeParse(ProductQuerySchema, params)
    if (!result.success) {
      return HttpResponse.json(
        { message: 'Invalid query', issues: result.issues.map((issue) => issue.message) },
        { status: 400 },
      )
    }

    const { limit, ...filters } = result.output
    const products = filterProducts(mockProducts, filters)
    return HttpResponse.json(limit ? products.slice(0, limit) : products)
  }),

  http.get(api('/products/:id'), async ({ params }) => {
    await delay()
    const product = mockProducts.find((p) => String(p.id) === params.id)
    if (!product) {
      return HttpResponse.json({ message: 'Product not found' }, { status: 404 })
    }
    return HttpResponse.json(product)
  }),
]
