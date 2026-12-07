import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import * as productsApi from './api'
import { isDeal } from './filters'
import type { Product } from './types'

export const SECTION_LIMITS = { featured: 8, deals: 4, electronics: 4 } as const

export const useProductsStore = defineStore('products', () => {
  const products = ref<Product[]>([])
  const loading = ref(false)
  const loaded = ref(false)
  const error = ref<string | null>(null)

  // Shared by concurrent callers so the catalogue is requested only once.
  let inFlight: Promise<void> | null = null

  const featuredProducts = computed(() => products.value.slice(0, SECTION_LIMITS.featured))
  const dealsProducts = computed(() =>
    products.value.filter(isDeal).slice(0, SECTION_LIMITS.deals),
  )
  const electronicsProducts = computed(() =>
    products.value
      .filter((p) => p.category === 'electronics')
      .slice(0, SECTION_LIMITS.electronics),
  )

  /** Loads the catalogue once; pass `force` to reload it. */
  function fetchProducts({ force = false } = {}): Promise<void> {
    if (inFlight) return inFlight
    if (loaded.value && !force) return Promise.resolve()

    loading.value = true
    error.value = null
    inFlight = productsApi
      .fetchProducts()
      .then((data) => {
        products.value = data
        loaded.value = true
      })
      .catch((e: unknown) => {
        error.value = e instanceof Error ? e.message : 'Failed to load products'
      })
      .finally(() => {
        loading.value = false
        inFlight = null
      })
    return inFlight
  }

  function getProductById(id: number): Product | undefined {
    return products.value.find((p) => p.id === id)
  }

  return {
    products,
    loading,
    loaded,
    error,
    featuredProducts,
    dealsProducts,
    electronicsProducts,
    fetchProducts,
    getProductById,
  }
})
