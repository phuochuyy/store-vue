import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { CART_STORAGE_KEY, useCartStore } from '@/features/cart/store'
import { makeProduct } from '@/__tests__/fixtures/products'

describe('cart store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts empty', () => {
    const cart = useCartStore()
    expect(cart.items).toEqual([])
    expect(cart.count).toBe(0)
    expect(cart.total).toBe(0)
  })

  it('adds a product and increases its quantity on repeat adds', () => {
    const cart = useCartStore()
    const product = makeProduct({ id: 1, price: 100, stock: 5 })

    expect(cart.add(product)).toBe(true)
    expect(cart.add(product, 2)).toBe(true)

    expect(cart.items).toHaveLength(1)
    expect(cart.quantityOf(1)).toBe(3)
    expect(cart.count).toBe(3)
    expect(cart.total).toBe(300)
  })

  it('counts and totals across products', () => {
    const cart = useCartStore()
    cart.add(makeProduct({ id: 1, price: 100 }), 2)
    cart.add(makeProduct({ id: 2, price: 250 }))

    expect(cart.count).toBe(3)
    expect(cart.total).toBe(450)
  })

  it('never exceeds the available stock', () => {
    const cart = useCartStore()
    const product = makeProduct({ id: 1, stock: 2 })

    expect(cart.add(product, 5)).toBe(true)
    expect(cart.quantityOf(1)).toBe(2)
    expect(cart.canAdd(product)).toBe(false)
    expect(cart.add(product)).toBe(false)
    expect(cart.quantityOf(1)).toBe(2)
  })

  it('refuses out-of-stock products and non-positive quantities', () => {
    const cart = useCartStore()

    expect(cart.add(makeProduct({ id: 1, stock: 0 }))).toBe(false)
    expect(cart.add(makeProduct({ id: 2 }), 0)).toBe(false)
    expect(cart.add(makeProduct({ id: 3 }), -1)).toBe(false)
    expect(cart.items).toEqual([])
  })

  it('removes a product and clears the cart', () => {
    const cart = useCartStore()
    cart.add(makeProduct({ id: 1 }))
    cart.add(makeProduct({ id: 2 }))

    cart.remove(1)
    expect(cart.items.map((i) => i.product.id)).toEqual([2])
    expect(cart.quantityOf(1)).toBe(0)

    cart.clear()
    expect(cart.count).toBe(0)
  })

  describe('persistence', () => {
    it('saves the cart to localStorage on every change', async () => {
      const cart = useCartStore()
      cart.add(makeProduct({ id: 1 }), 2)
      await nextTick()

      const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY)!)
      expect(saved).toEqual([{ product: makeProduct({ id: 1 }), quantity: 2 }])
    })

    it('restores a saved cart when the store is created', () => {
      const items = [{ product: makeProduct({ id: 7, price: 50 }), quantity: 3 }]
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))

      const cart = useCartStore()

      expect(cart.items).toEqual(items)
      expect(cart.total).toBe(150)
    })

    it.each([
      ['corrupt JSON', '{not json'],
      ['the wrong shape', JSON.stringify([{ product: { id: 'x' }, quantity: 1 }])],
      ['a zero quantity', JSON.stringify([{ product: makeProduct(), quantity: 0 }])],
    ])('starts empty and drops %s', (_label, raw) => {
      localStorage.setItem(CART_STORAGE_KEY, raw)

      const cart = useCartStore()

      expect(cart.items).toEqual([])
      expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull()
    })

    it('keeps working in memory when storage is full', async () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new DOMException('Quota exceeded', 'QuotaExceededError')
      })
      const cart = useCartStore()

      cart.add(makeProduct({ id: 1 }))
      await nextTick()

      expect(cart.count).toBe(1)
    })
  })
})
