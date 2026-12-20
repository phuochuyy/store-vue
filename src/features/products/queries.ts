import { toValue, type MaybeRefOrGetter } from 'vue'
import { useQuery } from '@pinia/colada'
import { fetchProduct, fetchProducts } from './api'
import type { ProductQuery } from './schemas'

/** Cache keys, so related queries can be invalidated together, e.g. `PRODUCT_KEYS.root`. */
export const PRODUCT_KEYS = {
  root: ['products'] as const,
  list: (query: ProductQuery) => ['products', 'list', query] as const,
  detail: (id: number) => ['products', 'detail', id] as const,
}

/** The product list for `query`; refetches when the query changes. */
export function useProductsQuery(query: MaybeRefOrGetter<ProductQuery> = {}) {
  return useQuery({
    key: () => PRODUCT_KEYS.list(stripEmpty(toValue(query))),
    query: ({ signal }) => fetchProducts(toValue(query), { signal }),
  })
}

/** One product by id. A missing product ends in an `ApiError` with status 404. */
export function useProductQuery(id: MaybeRefOrGetter<number>) {
  return useQuery({
    key: () => PRODUCT_KEYS.detail(toValue(id)),
    query: ({ signal }) => fetchProduct(toValue(id), { signal }),
  })
}

/** Leaves out undefined/empty fields so `{}` and `{ search: undefined }` share one cache entry. */
function stripEmpty(query: ProductQuery): ProductQuery {
  return Object.fromEntries(
    Object.entries(query).filter(
      ([, value]) => value !== undefined && value !== '' && value !== false,
    ),
  )
}
