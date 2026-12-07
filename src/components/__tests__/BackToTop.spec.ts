import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import BackToTop from '@/components/BackToTop.vue'

describe('BackToTop', () => {
  it('is a real button, so it works from the keyboard', () => {
    const button = mount(BackToTop).find('button')
    expect(button.exists()).toBe(true)
    expect(button.attributes('type')).toBe('button')
  })

  it('scrolls smoothly to the top when clicked', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})

    await mount(BackToTop).find('button').trigger('click')

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })
})
