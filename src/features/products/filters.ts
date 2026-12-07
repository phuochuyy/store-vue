import type { LocationQuery, LocationQueryRaw } from 'vue-router'
import type { Product, ProductFilters } from './types'

/** A product is a deal when its discount is strictly above this percentage. */
export const DEAL_MIN_DISCOUNT = 20

export function isDeal(product: Product): boolean {
  return (product.discount ?? 0) > DEAL_MIN_DISCOUNT
}

/** Lowercases and strips diacritics, so "dien thoai" matches "Điện thoại". */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/gi, 'd')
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

function firstValue(value: LocationQuery[string] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value
  return raw?.trim() || undefined
}

/** Reads filters from a route query, ignoring empty and repeated values. */
export function parseProductFilters(query: LocationQuery): ProductFilters {
  return {
    search: firstValue(query.search),
    category: firstValue(query.category),
    deals: firstValue(query.deals) === '1',
  }
}

/** Builds a route query from filters, leaving out empty ones. */
export function toProductQuery(filters: ProductFilters): LocationQueryRaw {
  const query: LocationQueryRaw = {}
  const search = filters.search?.trim()
  if (search) query.search = search
  if (filters.category) query.category = filters.category
  if (filters.deals) query.deals = '1'
  return query
}
