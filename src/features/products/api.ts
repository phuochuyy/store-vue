import type { Product } from './types'
import { mockProducts } from './mock-data'

export const MOCK_LATENCY_MS = 500

/**
 * Fetches the product catalogue.
 *
 * Served from mock data until the backend exists; swap the body for
 * `request<Product[]>({ url: '/products' })` from `@/api/client` then.
 */
export async function fetchProducts(): Promise<Product[]> {
  await new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS))
  // Return a copy so callers can never mutate the shared mock catalogue.
  return structuredClone(mockProducts)
}
