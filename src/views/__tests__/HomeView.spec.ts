import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import HomeView from '@/views/HomeView.vue'
import { fetchProducts } from '@/features/products/api'
import { mockProducts } from '@/features/products/mock-data'
import { CATEGORIES } from '@/features/products/categories'
import { deferred, mountWithPlugins } from '@/__tests__/helpers'
import type { Product } from '@/features/products/types'

vi.mock('@/features/products/api', () => ({ fetchProducts: vi.fn() }))
const fetchMock = vi.mocked(fetchProducts)

describe('HomeView', () => {
  beforeEach(() => {
    fetchMock.mockReset()
    fetchMock.mockResolvedValue(mockProducts)
  })

  it('renders the hero banner with a link to all products', async () => {
    const { wrapper } = await mountWithPlugins(HomeView)
    const hero = wrapper.find('.hero-section')

    expect(hero.find('h2').text()).toBe('Big Year-End Sale')
    expect(hero.find('.hero-button').attributes('href')).toBe('/products')
  })

  it('links every category to its product list', async () => {
    const { wrapper } = await mountWithPlugins(HomeView)
    const cards = wrapper.findAll('.category-card')

    expect(cards.map((c) => c.find('h3').text())).toEqual(CATEGORIES.map((c) => c.name))
    expect(cards[0]!.attributes('href')).toBe('/products?category=electronics')
    for (const card of cards) expect(card.find('svg.category-icon').exists()).toBe(true)
  })

  it('shows a loading message in each section while fetching', async () => {
    fetchMock.mockReturnValue(deferred<Product[]>().promise)
    const { wrapper } = await mountWithPlugins(HomeView)
    await flushPromises()

    expect(wrapper.findAll('.loading')).toHaveLength(3)
    expect(wrapper.findAll('.product-card')).toHaveLength(0)
  })

  it('fills each section once loaded', async () => {
    const { wrapper } = await mountWithPlugins(HomeView)
    await flushPromises()

    expect(wrapper.findAll('.loading')).toHaveLength(0)
    expect(wrapper.findAll('.deals-section .product-card')).toHaveLength(4)
    expect(wrapper.findAll('.electronics-section .product-card')).toHaveLength(4)
    expect(wrapper.findAll('.featured-section .product-card')).toHaveLength(8)
  })

  it('links each "See all" to the matching list', async () => {
    const { wrapper } = await mountWithPlugins(HomeView)
    await flushPromises()

    const hrefs = wrapper.findAll('.see-all').map((a) => a.attributes('href'))
    expect(hrefs).toEqual(['/products?deals=1', '/products?category=electronics', '/products'])
  })

  it('shows an error with a working retry when loading fails', async () => {
    fetchMock.mockRejectedValueOnce(new Error('Network down'))
    const { wrapper } = await mountWithPlugins(HomeView)
    await flushPromises()

    expect(wrapper.find('[role="alert"]').text()).toContain('Network down')
    expect(wrapper.findAll('.product-card')).toHaveLength(0)

    await wrapper.find('[role="alert"] button').trigger('click')
    await flushPromises()

    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(wrapper.findAll('.featured-section .product-card')).toHaveLength(8)
  })
})
