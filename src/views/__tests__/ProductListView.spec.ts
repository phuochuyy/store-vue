import { describe, expect, it } from 'vitest'
import ProductListView from '@/views/ProductListView.vue'
import { mockProducts } from '@/mocks/data/products'
import { failApi, holdApi, mountWithPlugins, settle } from '@/__tests__/helpers'

async function mountAt(route: string) {
  const mounted = await mountWithPlugins(ProductListView, { route })
  await settle()
  return mounted
}

const names = (wrapper: Awaited<ReturnType<typeof mountAt>>['wrapper']) =>
  wrapper.findAll('.product-name').map((n) => n.text())

describe('ProductListView', () => {
  it('shows a loading state until the products arrive', async () => {
    const hold = holdApi('/products')
    const { wrapper } = await mountAt('/products')

    expect(wrapper.find('[role="status"]').text()).toBe('Loading...')
    expect(wrapper.find('.result-count').exists()).toBe(false)

    hold.release()
    await settle()
    expect(wrapper.find('[role="status"]').exists()).toBe(false)
    expect(wrapper.findAll('.product-card')).toHaveLength(mockProducts.length)
  })

  it('lists all products without filters', async () => {
    const { wrapper } = await mountAt('/products')

    expect(wrapper.find('h1').text()).toBe('All Products')
    expect(wrapper.findAll('.product-card')).toHaveLength(mockProducts.length)
    expect(wrapper.find('.result-count').text()).toBe(`${mockProducts.length} results`)
  })

  it('shows search results', async () => {
    const { wrapper } = await mountAt('/products?search=iphone')

    expect(wrapper.find('h1').text()).toBe('Results for "iphone"')
    expect(names(wrapper)).toEqual(['iPhone 15 Pro Max 256GB - Titanium Blue'])
    expect(wrapper.find('.result-count').text()).toBe('1 result')
  })

  it('filters by category and names it in the title', async () => {
    const { wrapper } = await mountAt('/products?category=clothing')

    expect(wrapper.find('h1').text()).toBe('Fashion')
    expect(wrapper.findAll('.product-card')).toHaveLength(2)
  })

  it('shows deals', async () => {
    const { wrapper } = await mountAt('/products?deals=1')

    expect(wrapper.find('h1').text()).toBe("Today's Deals")
    expect(wrapper.findAll('.product-card')).toHaveLength(4)
  })

  it('shows an empty state with a way back', async () => {
    const { wrapper } = await mountAt('/products?search=zzzz')

    expect(wrapper.find('.status-panel').text()).toContain('No products match')
    expect(wrapper.find('.status-panel a').attributes('href')).toBe('/products')
    expect(wrapper.find('.result-count').text()).toBe('0 results')
  })

  it('updates when the query changes', async () => {
    const { wrapper, router } = await mountAt('/products?search=iphone')

    await router.push('/products?search=sony')
    await settle()

    expect(names(wrapper)).toEqual(['Sony WH-1000XM5 Wireless Headphones'])
  })

  it('shows an error with retry when loading fails', async () => {
    const api = failApi('/products')
    const { wrapper } = await mountAt('/products')

    expect(wrapper.find('[role="alert"]').text()).toContain('Could not load products')
    expect(wrapper.find('.result-count').exists()).toBe(false)

    api.recover()
    await wrapper.find('[role="alert"] button').trigger('click')
    await settle()

    expect(wrapper.findAll('.product-card')).toHaveLength(mockProducts.length)
  })

  it('sets a title per filter and keeps search results out of the index', async () => {
    await mountAt('/products?category=clothing')
    await settle()
    expect(document.title).toBe('Fashion · StoreVue')
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'index, follow',
    )

    await mountAt('/products?search=sony')
    await settle()
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, follow',
    )
  })
})
