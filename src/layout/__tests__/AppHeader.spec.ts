import { describe, expect, it } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import AppHeader from '@/layout/AppHeader.vue'
import { useCartStore } from '@/features/cart/store'
import { CATEGORIES } from '@/features/products/categories'
import { makeProduct } from '@/__tests__/fixtures/products'
import { mountWithPlugins } from '@/__tests__/helpers'

async function search(text: string, category = '') {
  const mounted = await mountWithPlugins(AppHeader)
  await mounted.wrapper.find('.search-input').setValue(text)
  await mounted.wrapper.find('.search-category').setValue(category)
  await mounted.wrapper.find('form[role="search"]').trigger('submit')
  await flushPromises()
  return mounted
}

describe('AppHeader', () => {
  it('links the logo to the home page', async () => {
    const { wrapper } = await mountWithPlugins(AppHeader)
    expect(wrapper.find('.logo-link').attributes('href')).toBe('/')
  })

  it("links Today's Deals to the deals list", async () => {
    const { wrapper } = await mountWithPlugins(AppHeader)
    const deals = wrapper.findAll('.nav-link').find((l) => l.text() === "Today's Deals")
    expect(deals?.attributes('href')).toBe('/products?deals=1')
  })

  it('offers every category in the search select', async () => {
    const { wrapper } = await mountWithPlugins(AppHeader)
    const options = wrapper.findAll('.search-category option').map((o) => o.text())
    expect(options).toEqual(['All', ...CATEGORIES.map((c) => c.name)])
  })

  describe('cart count', () => {
    it('is hidden while the cart is empty', async () => {
      const { wrapper } = await mountWithPlugins(AppHeader)
      expect(wrapper.find('.cart-count').exists()).toBe(false)
    })

    it('shows the number of items in the cart', async () => {
      const { wrapper } = await mountWithPlugins(AppHeader)
      useCartStore().add(makeProduct({ id: 1 }), 2)
      useCartStore().add(makeProduct({ id: 2 }))
      await flushPromises()

      expect(wrapper.find('.cart-count').text()).toBe('3')
      expect(wrapper.find('.cart-link').attributes('aria-label')).toBe('Cart, 3 items')
    })
  })

  describe('search', () => {
    it('goes to the product list with the query', async () => {
      const { router } = await search('laptop')
      expect(router.currentRoute.value.fullPath).toBe('/products?search=laptop')
    })

    it('trims surrounding whitespace from the query', async () => {
      const { router } = await search('  laptop  ')
      expect(router.currentRoute.value.query).toEqual({ search: 'laptop' })
    })

    it('includes the selected category', async () => {
      const { router } = await search('dell', 'electronics')
      expect(router.currentRoute.value.query).toEqual({ search: 'dell', category: 'electronics' })
    })

    it('browses a category with an empty query', async () => {
      const { router } = await search('', 'clothing')
      expect(router.currentRoute.value.query).toEqual({ category: 'clothing' })
    })

    it.each(['', '   '])('does nothing for an empty query and no category (%j)', async (text) => {
      const { router } = await search(text)
      expect(router.currentRoute.value.name).toBe('home')
    })

    it('fills the search box from the URL', async () => {
      const { wrapper } = await mountWithPlugins(AppHeader, {
        route: '/products?search=iphone&category=electronics',
      })
      expect((wrapper.find('.search-input').element as HTMLInputElement).value).toBe('iphone')
      expect((wrapper.find('.search-category').element as HTMLSelectElement).value).toBe(
        'electronics',
      )
    })

    it('clears the search box when leaving the results', async () => {
      const { wrapper, router } = await mountWithPlugins(AppHeader, {
        route: '/products?search=iphone',
      })

      await router.push('/')
      await flushPromises()

      expect((wrapper.find('.search-input').element as HTMLInputElement).value).toBe('')
    })
  })
})
