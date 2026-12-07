import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import App from '@/App.vue'
import { fetchProducts } from '@/features/products/api'
import { mockProducts } from '@/features/products/mock-data'
import { mountWithPlugins } from '@/__tests__/helpers'

vi.mock('@/features/products/api', () => ({ fetchProducts: vi.fn() }))

describe('App (integration)', () => {
  beforeEach(() => {
    vi.mocked(fetchProducts).mockReset()
    vi.mocked(fetchProducts).mockResolvedValue(mockProducts)
  })

  it('renders the shell without nesting a second #app element', async () => {
    const { wrapper } = await mountWithPlugins(App)
    await flushPromises()

    expect(wrapper.find('header.header').exists()).toBe(true)
    expect(wrapper.find('main .home').exists()).toBe(true)
    expect(wrapper.find('.back-to-top').exists()).toBe(true)
    expect(wrapper.find('#app').exists()).toBe(false)
  })

  it('search → results → product detail → add to cart', async () => {
    const { wrapper, router } = await mountWithPlugins(App)
    await flushPromises()

    await wrapper.find('.search-input').setValue('  sony ')
    await wrapper.find('form[role="search"]').trigger('submit')
    await flushPromises()

    expect(router.currentRoute.value.fullPath).toBe('/products?search=sony')
    expect(wrapper.find('h1').text()).toBe('Results for "sony"')

    await wrapper.find('a.product-link').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.fullPath).toBe('/products/5')
    expect(wrapper.find('.detail h1').text()).toBe('Sony WH-1000XM5 Wireless Headphones')

    await wrapper.find('.add-to-cart-btn').trigger('click')
    expect(wrapper.find('.cart-count').text()).toBe('1')
  })

  it('shows the not-found page for unknown URLs', async () => {
    const { wrapper } = await mountWithPlugins(App, { route: '/nowhere' })
    await flushPromises()

    expect(wrapper.find('main h1').text()).toBe('Page not found')
  })
})
