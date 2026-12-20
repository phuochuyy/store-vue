import * as v from 'valibot'
import { request } from '@/api/client'
import { toProductQuery } from './filters'
import { ProductListSchema, ProductSchema, type Product, type ProductQuery } from './schemas'

interface CallOptions {
  signal?: AbortSignal
}

/** GET /products: the catalogue, filtered on the server. */
export async function fetchProducts(
  query: ProductQuery = {},
  { signal }: CallOptions = {},
): Promise<Product[]> {
  const body = await request('/products', { query: toProductQuery(query), signal })
  return v.parse(ProductListSchema, body)
}

/** GET /products/:id. Rejects with `ApiError` (status 404) when it does not exist. */
export async function fetchProduct(id: number, { signal }: CallOptions = {}): Promise<Product> {
  const body = await request(`/products/${id}`, { signal })
  return v.parse(ProductSchema, body)
}
