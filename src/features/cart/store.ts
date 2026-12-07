import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Product } from '@/features/products/types'

export interface CartItem {
  product: Product
  quantity: number
}

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])

  const count = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))
  const total = computed(() =>
    items.value.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
  )

  function quantityOf(productId: number): number {
    return items.value.find((item) => item.product.id === productId)?.quantity ?? 0
  }

  function canAdd(product: Product): boolean {
    return quantityOf(product.id) < product.stock
  }

  /** Adds up to the available stock. Returns false if nothing could be added. */
  function add(product: Product, quantity = 1): boolean {
    if (quantity <= 0 || !canAdd(product)) return false

    const item = items.value.find((i) => i.product.id === product.id)
    const next = Math.min((item?.quantity ?? 0) + quantity, product.stock)
    if (item) item.quantity = next
    else items.value.push({ product, quantity: next })
    return true
  }

  function remove(productId: number): void {
    items.value = items.value.filter((item) => item.product.id !== productId)
  }

  function clear(): void {
    items.value = []
  }

  return { items, count, total, quantityOf, canAdd, add, remove, clear }
})
