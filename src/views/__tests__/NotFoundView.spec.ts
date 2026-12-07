import { describe, expect, it } from 'vitest'
import NotFoundView from '@/views/NotFoundView.vue'
import { mountWithPlugins } from '@/__tests__/helpers'

describe('NotFoundView', () => {
  it('explains the page is missing and links home', async () => {
    const { wrapper } = await mountWithPlugins(NotFoundView, { route: '/nope' })

    expect(wrapper.find('h1').text()).toBe('Page not found')
    expect(wrapper.find('a').attributes('href')).toBe('/')
  })
})
