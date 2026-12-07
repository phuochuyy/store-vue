import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import ProductListView from '@/views/ProductListView.vue'
import { fetchProducts } from '@/features/products/api'
import { mockProducts } from '@/features/products/mock-data'
import { mountWithPlugins } from '@/__tests__/helpers'

vi.mock('@/features/products/api', () => ({ fetchProducts: vi.fn() }))
const fetchMock = vi.mocked(fetchProducts)

async function mountAt(route: string) {
  const mounted = await mountWithPlugins(ProductListView, { route })
  await flushPromises()
  return mounted
}

const names = (wrapper: Awaited<ReturnType<typeof mountAt>>['wrapper']) =>
  wrapper.findAll('.product-name').map((n) => n.text())

describe('ProductListView', () => {
  beforeEach(() => {
    fetchMock.mockReset()
    fetchMock.mockResolvedValue(mockProducts)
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

    expect(wrapper.find('.empty').text()).toContain('No products match')
    expect(wrapper.find('.empty a').attributes('href')).toBe('/products')
  })

  it('updates when the query changes', async () => {
    const { wrapper, router } = await mountAt('/products?search=iphone')

    await router.push('/products?search=sony')
    await flushPromises()

    expect(names(wrapper)).toEqual(['Sony WH-1000XM5 Wireless Headphones'])
  })

  it('shows an error with retry when loading fails', async () => {
    fetchMock.mockRejectedValueOnce(new Error('Network down'))
    const { wrapper } = await mountAt('/products')

    expect(wrapper.find('[role="alert"]').text()).toContain('Network down')

    await wrapper.find('[role="alert"] button').trigger('click')
    await flushPromises()

    expect(wrapper.findAll('.product-card')).toHaveLength(mockProducts.length)
  })
})
