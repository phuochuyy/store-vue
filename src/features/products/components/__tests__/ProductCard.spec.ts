import { describe, expect, it } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import ProductCard from '@/features/products/components/ProductCard.vue'
import { useCartStore } from '@/features/cart/store'
import { makeProduct } from '@/__tests__/fixtures/products'
import { mountWithPlugins } from '@/__tests__/helpers'
import type { Product } from '@/features/products/schemas'

function mountCard(overrides: Partial<Product> = {}) {
  return mountWithPlugins(ProductCard, { props: { product: makeProduct(overrides) } })
}

describe('ProductCard', () => {
  it('renders the name, image and alt text', async () => {
    const { wrapper } = await mountCard({ name: 'Dell XPS 15', image: 'https://img/xps.jpg' })

    expect(wrapper.find('.product-name').text()).toBe('Dell XPS 15')
    expect(wrapper.find('.product-name').attributes('title')).toBe('Dell XPS 15')
    const img = wrapper.find('img')
    expect(img.attributes('src')).toBe('https://img/xps.jpg')
    expect(img.attributes('alt')).toBe('Dell XPS 15')
    expect(img.attributes('width')).toBe('400')
    expect(img.attributes('loading')).toBe('lazy')
  })

  it('offers resized images when the host supports it', async () => {
    const { wrapper } = await mountCard({ image: 'https://images.unsplash.com/photo-1' })
    const img = wrapper.find('img')

    expect(img.attributes('src')).toContain('w=400')
    expect(img.attributes('srcset')).toContain('800w')
    expect(img.attributes('sizes')).toBeDefined()
  })

  it('shows a placeholder when the image fails to load', async () => {
    const { wrapper } = await mountCard({ name: 'Broken' })

    await wrapper.find('img').trigger('error')

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('[role="img"][aria-label="Broken"]').exists()).toBe(true)
  })

  describe('price', () => {
    it('formats the price and the original price in VND', async () => {
      const { wrapper } = await mountCard({ price: 24990000, originalPrice: 29990000 })
      expect(wrapper.find('.current-price').text()).toBe('24.990.000\u00a0₫')
      expect(wrapper.find('.original-price').text()).toBe('29.990.000\u00a0₫')
    })

    it('hides the original price when absent', async () => {
      const { wrapper } = await mountCard({ originalPrice: undefined })
      expect(wrapper.find('.original-price').exists()).toBe(false)
    })
  })

  describe('badges', () => {
    it('shows Prime badge and free shipping only for Prime products', async () => {
      const prime = (await mountCard({ isPrime: true })).wrapper
      expect(prime.find('.prime-badge').exists()).toBe(true)
      expect(prime.find('.prime-info').text()).toContain('Free shipping')

      const regular = (await mountCard({ isPrime: false })).wrapper
      expect(regular.find('.prime-badge').exists()).toBe(false)
      expect(regular.find('.prime-info').exists()).toBe(false)
    })

    it('shows the discount percentage, and hides it without a discount', async () => {
      expect((await mountCard({ discount: 17 })).wrapper.find('.discount-badge').text()).toBe(
        '-17%',
      )
      expect((await mountCard({ discount: 0 })).wrapper.find('.discount-badge').exists()).toBe(
        false,
      )
    })

    it('shows the brand when present', async () => {
      expect((await mountCard({ brand: 'Sony' })).wrapper.find('.product-brand').text()).toBe(
        'Brand: Sony',
      )
      expect((await mountCard({ brand: undefined })).wrapper.find('.product-brand').exists()).toBe(
        false,
      )
    })
  })

  describe('rating', () => {
    it.each([
      [4.5, '★★★★★'],
      [4.2, '★★★★☆'],
      [1, '★☆☆☆☆'],
    ])('rating %s renders %s', async (rating, stars) => {
      const { wrapper } = await mountCard({ rating })
      expect(wrapper.find('.stars').text().replace(/\s/g, '')).toBe(stars)
    })

    it('labels the stars and shows the review count', async () => {
      const { wrapper } = await mountCard({ rating: 4.8, reviewCount: 567 })
      expect(wrapper.find('.stars').attributes('aria-label')).toBe('Rated 4.8 out of 5')
      expect(wrapper.find('.rating-text').text()).toBe('4.8 (567)')
    })

    it('hides the rating for unrated products', async () => {
      const { wrapper } = await mountCard({ rating: 0 })
      expect(wrapper.find('.product-rating').exists()).toBe(false)
    })
  })

  describe('navigation', () => {
    it('links the name to the product detail page', async () => {
      const { wrapper } = await mountCard({ id: 42 })
      expect(wrapper.find('a.product-link').attributes('href')).toBe('/products/42')
    })

    it('opens the detail page when the link is clicked', async () => {
      const { wrapper, router } = await mountCard({ id: 42 })

      await wrapper.find('a.product-link').trigger('click')
      await flushPromises()

      expect(router.currentRoute.value.name).toBe('product-detail')
      expect(router.currentRoute.value.params.id).toBe('42')
    })
  })

  describe('add to cart', () => {
    it('adds the product to the cart without navigating', async () => {
      const { wrapper, router } = await mountCard({ id: 7, stock: 3 })
      const cart = useCartStore()

      await wrapper.find('.add-to-cart-btn').trigger('click')
      await flushPromises()

      expect(cart.quantityOf(7)).toBe(1)
      expect(router.currentRoute.value.name).toBe('home')
    })

    it('is disabled and says Out of Stock when stock is 0', async () => {
      const { wrapper } = await mountCard({ stock: 0 })
      const button = wrapper.find('.add-to-cart-btn')

      expect(button.text()).toBe('Out of Stock')
      expect(button.attributes('disabled')).toBeDefined()
    })

    it('is disabled once the whole stock is in the cart', async () => {
      const { wrapper } = await mountCard({ stock: 1 })
      const button = wrapper.find('.add-to-cart-btn')
      expect(button.text()).toBe('Add to Cart')

      await button.trigger('click')

      expect(button.text()).toBe('All in Cart')
      expect(button.attributes('disabled')).toBeDefined()
    })
  })
})
