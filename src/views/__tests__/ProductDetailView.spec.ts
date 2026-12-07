import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import ProductDetailView from '@/views/ProductDetailView.vue'
import { fetchProducts } from '@/features/products/api'
import { mockProducts } from '@/features/products/mock-data'
import { useCartStore } from '@/features/cart/store'
import { makeProduct } from '@/__tests__/fixtures/products'
import { mountWithPlugins } from '@/__tests__/helpers'

vi.mock('@/features/products/api', () => ({ fetchProducts: vi.fn() }))
const fetchMock = vi.mocked(fetchProducts)

async function mountDetail(id: number) {
  const mounted = await mountWithPlugins(ProductDetailView, {
    route: `/products/${id}`,
    props: { id },
  })
  await flushPromises()
  return mounted
}

describe('ProductDetailView', () => {
  beforeEach(() => {
    fetchMock.mockReset()
    fetchMock.mockResolvedValue(mockProducts)
  })

  it('shows the product details', async () => {
    const { wrapper } = await mountDetail(1)

    expect(wrapper.find('h1').text()).toBe(mockProducts[0]!.name)
    expect(wrapper.find('.current-price').text()).toBe('24,990,000 VND')
    expect(wrapper.find('.original-price').text()).toBe('29,990,000 VND')
    expect(wrapper.find('.discount').text()).toBe('-17%')
    expect(wrapper.find('.description').text()).toBe(mockProducts[0]!.description)
    expect(wrapper.find('.stock').text()).toBe('In stock: 15')
    expect(wrapper.find('.brand').text()).toBe('Brand: Dell')
  })

  it('links the breadcrumb to the product category', async () => {
    const { wrapper } = await mountDetail(3)
    const links = wrapper.findAll('.breadcrumb a')

    expect(links.map((l) => l.text())).toEqual(['Products', 'Fashion'])
    expect(links[1]!.attributes('href')).toBe('/products?category=clothing')
  })

  it('adds to the cart and shows the quantity in cart', async () => {
    const { wrapper } = await mountDetail(2)

    await wrapper.find('.add-to-cart-btn').trigger('click')
    await wrapper.find('.add-to-cart-btn').trigger('click')

    expect(useCartStore().quantityOf(2)).toBe(2)
    expect(wrapper.find('.in-cart').text()).toBe('In your cart: 2')
  })

  it('disables Add to Cart for out-of-stock products', async () => {
    fetchMock.mockResolvedValue([makeProduct({ id: 9, stock: 0 })])
    const { wrapper } = await mountDetail(9)

    expect(wrapper.find('.stock').text()).toBe('Out of stock')
    const button = wrapper.find('.add-to-cart-btn')
    expect(button.text()).toBe('Out of Stock')
    expect(button.attributes('disabled')).toBeDefined()
  })

  it('shows not found for an unknown id', async () => {
    const { wrapper } = await mountDetail(999)

    expect(wrapper.find('.not-found h1').text()).toBe('Product not found')
    expect(wrapper.find('.not-found a').attributes('href')).toBe('/products')
  })

  it('shows an error with retry when loading fails', async () => {
    fetchMock.mockRejectedValueOnce(new Error('Network down'))
    const { wrapper } = await mountDetail(1)

    expect(wrapper.find('[role="alert"]').text()).toContain('Network down')

    await wrapper.find('[role="alert"] button').trigger('click')
    await flushPromises()

    expect(wrapper.find('h1').text()).toBe(mockProducts[0]!.name)
  })
})
