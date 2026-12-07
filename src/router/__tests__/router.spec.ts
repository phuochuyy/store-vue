import { describe, expect, it } from 'vitest'
import type { RouteLocationNormalized } from 'vue-router'
import router from '@/router'

describe('router', () => {
  it.each([
    ['/', 'home'],
    ['/products', 'products'],
    ['/products?search=laptop&category=electronics', 'products'],
    ['/products/1', 'product-detail'],
    ['/products/abc', 'not-found'],
    ['/does-not-exist', 'not-found'],
    ['/a/b/c', 'not-found'],
  ])('%s → %s', (path, name) => {
    expect(router.resolve(path).name).toBe(name)
  })

  it('passes the product id to the detail view as a number', () => {
    const route = router.resolve('/products/42')
    const props = route.matched[0]!.props.default

    expect(typeof props).toBe('function')
    expect((props as (r: typeof route) => unknown)(route)).toEqual({ id: 42 })
  })

  it('scrolls to the top on new pages and restores position on back/forward', () => {
    const scroll = router.options.scrollBehavior!
    const to = router.resolve('/products') as RouteLocationNormalized
    const from = router.resolve('/') as RouteLocationNormalized

    expect(scroll(to, from, null)).toEqual({ top: 0 })
    expect(scroll(to, from, { left: 0, top: 500 })).toEqual({ left: 0, top: 500 })
  })
})
