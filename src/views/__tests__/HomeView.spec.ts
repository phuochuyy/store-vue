import { describe, expect, it } from 'vitest'
import { http, HttpResponse } from 'msw/http'
import HomeView from '@/views/HomeView.vue'
import { CATEGORIES } from '@/features/products/categories'
import { server } from '@/mocks/node'
import { apiUrl, failApi, holdApi, mountWithPlugins, settle } from '@/__tests__/helpers'

describe('HomeView', () => {
  it('renders the hero banner with a link to all products', async () => {
    const { wrapper } = await mountWithPlugins(HomeView)
    const hero = wrapper.find('.hero-section')

    expect(hero.find('h1').text()).toBe('Big Year-End Sale')
    expect(hero.find('.hero-button').attributes('href')).toBe('/products')
  })

  it('links every category to its product list', async () => {
    const { wrapper } = await mountWithPlugins(HomeView)
    const cards = wrapper.findAll('.category-card')

    expect(cards.map((c) => c.find('.category-name').text())).toEqual(CATEGORIES.map((c) => c.name))
    expect(cards[0]!.attributes('href')).toBe('/products?category=electronics')
    for (const card of cards) expect(card.find('svg.category-icon').exists()).toBe(true)
  })

  it('shows a loading message in each section while fetching', async () => {
    holdApi('/products')
    const { wrapper } = await mountWithPlugins(HomeView)
    await settle()

    expect(wrapper.findAll('[role="status"]')).toHaveLength(3)
    expect(wrapper.findAll('.product-card')).toHaveLength(0)
  })

  it('fills each section once loaded', async () => {
    const { wrapper } = await mountWithPlugins(HomeView)
    await settle()

    expect(wrapper.findAll('[role="status"]')).toHaveLength(0)
    expect(wrapper.findAll('.deals-section .product-card')).toHaveLength(4)
    expect(wrapper.findAll('.electronics-section .product-card')).toHaveLength(4)
    expect(wrapper.findAll('.featured-section .product-card')).toHaveLength(8)
  })

  it('links each "See all" to the matching list', async () => {
    const { wrapper } = await mountWithPlugins(HomeView)
    await settle()

    const hrefs = wrapper.findAll('.see-all').map((a) => a.attributes('href'))
    expect(hrefs).toEqual(['/products?deals=1', '/products?category=electronics', '/products'])
  })

  it('fails, and retries, one section without blocking the others', async () => {
    let failing = true
    server.use(
      http.get(apiUrl('/products'), ({ request }) => {
        const isDeals = new URL(request.url).searchParams.get('deals') === '1'
        if (isDeals && failing) return HttpResponse.json({}, { status: 500 })
      }),
    )
    const { wrapper } = await mountWithPlugins(HomeView)
    await settle()

    const alert = wrapper.find('.deals-section [role="alert"]')
    expect(alert.text()).toContain('Could not load products')
    expect(wrapper.findAll('.featured-section .product-card')).toHaveLength(8)

    failing = false
    await alert.find('button').trigger('click')
    await settle()

    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(wrapper.findAll('.deals-section .product-card')).toHaveLength(4)
  })

  it('shows an error in every section when the API is down', async () => {
    failApi('/products')
    const { wrapper } = await mountWithPlugins(HomeView)
    await settle()

    expect(wrapper.findAll('[role="alert"]')).toHaveLength(3)
    expect(wrapper.findAll('.product-card')).toHaveLength(0)
  })

  it('uses the brand alone as the page title', async () => {
    await mountWithPlugins(HomeView)
    await settle()
    expect(document.title).toBe('StoreVue')
  })
})
