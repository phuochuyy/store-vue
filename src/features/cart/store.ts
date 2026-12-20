import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import * as v from 'valibot'
import { ProductSchema, type Product } from '@/features/products/schemas'

/** Bump the version when the stored shape changes, so old carts are dropped, not misread. */
export const CART_STORAGE_KEY = 'cart:v1'

const CartItemSchema = v.object({
  product: ProductSchema,
  quantity: v.pipe(v.number(), v.integer(), v.minValue(1)),
})
const StoredCartSchema = v.array(CartItemSchema)

export type CartItem = v.InferOutput<typeof CartItemSchema>

/** Reads the saved cart. Missing, corrupt or outdated data gives an empty cart. */
function loadCart(storage: Storage): CartItem[] {
  try {
    const raw = storage.getItem(CART_STORAGE_KEY)
    if (!raw) return []
    const result = v.safeParse(StoredCartSchema, JSON.parse(raw))
    if (result.success) return result.output
  } catch {
    // Invalid JSON or storage blocked: fall through and start empty.
  }
  try {
    storage.removeItem(CART_STORAGE_KEY)
  } catch {
    // Storage blocked.
  }
  return []
}

function saveCart(storage: Storage, items: CartItem[]): void {
  try {
    storage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Storage can be full or blocked (private mode); the cart still works in memory.
  }
}

/** The cart, kept in localStorage so it survives a reload. */
export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>(loadCart(localStorage))
  watch(items, (value) => saveCart(localStorage, value), { deep: true })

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
