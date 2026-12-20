import * as v from 'valibot'
import { ProductQuerySchema, type Product, type ProductQuery } from './schemas'

/** A product is a deal when its discount is strictly above this percentage. */
export const DEAL_MIN_DISCOUNT = 20

/** Filters for the product list, as carried in the page URL. */
export type ProductFilters = Pick<ProductQuery, 'search' | 'category' | 'deals'>

export function isDeal(product: Product): boolean {
  return (product.discount ?? 0) > DEAL_MIN_DISCOUNT
}

/** Lowercases and strips diacritics, so "zurich" matches "Zürich". */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/\u0111/gi, 'd') // d with stroke has no NFD decomposition
    .toLowerCase()
}

/** Every search word must appear in the product's name, brand or description. */
export function filterProducts(products: readonly Product[], filters: ProductFilters): Product[] {
  const terms = filters.search ? normalize(filters.search).split(/\s+/).filter(Boolean) : []

  return products.filter((product) => {
    if (filters.category && product.category !== filters.category) return false
    if (filters.deals && !isDeal(product)) return false
    if (terms.length === 0) return true

    const haystack = normalize(`${product.name} ${product.brand ?? ''} ${product.description}`)
    return terms.every((term) => haystack.includes(term))
  })
}

/** Reads filters from a route query; an invalid query yields no filters. */
export function parseProductFilters(query: Record<string, unknown>): ProductFilters {
  const result = v.safeParse(ProductQuerySchema, query)
  if (!result.success) return {}
  const { search, category, deals } = result.output
  return {
    ...(search && { search }),
    ...(category && { category }),
    ...(deals && { deals }),
  }
}

/** Builds a URL query from filters, leaving out empty ones. */
export function toProductQuery(filters: ProductQuery): Record<string, string> {
  const query: Record<string, string> = {}
  const search = filters.search?.trim()
  if (search) query.search = search
  if (filters.category) query.category = filters.category
  if (filters.deals) query.deals = '1'
  if (filters.limit) query.limit = String(filters.limit)
  return query
}
