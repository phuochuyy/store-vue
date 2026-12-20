import { describe, expect, it } from 'vitest'
import { http, HttpResponse } from 'msw/http'
import ProductDetailView from '@/views/ProductDetailView.vue'
import { useCartStore } from '@/features/cart/store'
import { server } from '@/mocks/node'
import { mockProducts } from '@/mocks/data/products'
import { makeProduct } from '@/__tests__/fixtures/products'
import { apiUrl, failApi, mountWithPlugins, settle } from '@/__tests__/helpers'

async function mountDetail(id: number) {
  const mounted = await mountWithPlugins(ProductDetailView, {
    route: `/products/${id}`,
    props: { id },
  })
  await settle()
  return mounted
}

describe('ProductDetailView', () => {
  it('shows the product details', async () => {
    const { wrapper } = await mountDetail(1)

    expect(wrapper.find('h1').text()).toBe(mockProducts[0]!.name)
    expect(wrapper.find('.current-price').text()).toBe('24.990.000\u00a0₫')
    expect(wrapper.find('.original-price').text()).toBe('29.990.000\u00a0₫')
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
    server.use(
      http.get(apiUrl('/products/9'), () => HttpResponse.json(makeProduct({ id: 9, stock: 0 }))),
    )
    const { wrapper } = await mountDetail(9)

    expect(wrapper.find('.stock').text()).toBe('Out of stock')
    const button = wrapper.find('.add-to-cart-btn')
    expect(button.text()).toBe('Out of Stock')
    expect(button.attributes('disabled')).toBeDefined()
  })

  it('shows not found for an unknown id', async () => {
    const { wrapper } = await mountDetail(999)

    expect(wrapper.find('h1').text()).toBe('Product not found')
    expect(wrapper.find('.status-panel a').attributes('href')).toBe('/products')
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(document.title).toBe('Product not found · StoreVue')
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, follow',
    )
  })

  it('shows an error with retry when loading fails', async () => {
    const api = failApi('/products/1')
    const { wrapper } = await mountDetail(1)

    expect(wrapper.find('[role="alert"]').text()).toContain('Could not load the product')

    api.recover()
    await wrapper.find('[role="alert"] button').trigger('click')
    await settle()

    expect(wrapper.find('h1').text()).toBe(mockProducts[0]!.name)
  })

  it('sets the title, description and product structured data', async () => {
    await mountDetail(1)
    await settle()

    expect(document.title).toBe(`${mockProducts[0]!.name} · StoreVue`)
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      mockProducts[0]!.description,
    )
    const jsonLd = JSON.parse(
      document.querySelector('script[type="application/ld+json"]')!.textContent!,
    )
    expect(jsonLd).toMatchObject({
      '@type': 'Product',
      sku: '1',
      offers: { priceCurrency: 'VND', price: mockProducts[0]!.price },
    })
  })
})
