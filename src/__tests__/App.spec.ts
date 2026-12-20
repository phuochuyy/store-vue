import { describe, expect, it } from 'vitest'
import App from '@/App.vue'
import { mountWithPlugins, settle } from '@/__tests__/helpers'

describe('App (integration)', () => {
  it('renders the shell without nesting a second #app element', async () => {
    const { wrapper } = await mountWithPlugins(App)
    await settle()

    expect(wrapper.find('header.header').exists()).toBe(true)
    expect(wrapper.find('main .home').exists()).toBe(true)
    expect(wrapper.find('.back-to-top').exists()).toBe(true)
    expect(wrapper.find('#app').exists()).toBe(false)
  })

  it('has a skip link to the main content', async () => {
    const { wrapper } = await mountWithPlugins(App)

    expect(wrapper.find('a.skip-link').attributes('href')).toBe('#main')
    expect(wrapper.find('main#main').exists()).toBe(true)
  })

  it('search → results → product detail → add to cart', async () => {
    const { wrapper, router } = await mountWithPlugins(App)
    await settle()

    await wrapper.find('.search-input').setValue('  sony ')
    await wrapper.find('form[role="search"]').trigger('submit')
    await settle()

    expect(router.currentRoute.value.fullPath).toBe('/products?search=sony')
    expect(wrapper.find('h1').text()).toBe('Results for "sony"')

    await wrapper.find('a.product-link').trigger('click')
    await settle()

    expect(router.currentRoute.value.fullPath).toBe('/products/5')
    expect(wrapper.find('.detail h1').text()).toBe('Sony WH-1000XM5 Wireless Headphones')

    await wrapper.find('.add-to-cart-btn').trigger('click')
    expect(wrapper.find('.cart-count').text()).toBe('1')
  })

  it('shows the not-found page for unknown URLs', async () => {
    const { wrapper } = await mountWithPlugins(App, { route: '/nowhere' })
    await settle()

    expect(wrapper.find('main h1').text()).toBe('Page not found')
  })
})
