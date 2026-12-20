import { describe, expect, it } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { createPinia, type Pinia } from 'pinia'
import { PiniaColada } from '@pinia/colada'
import { http, HttpResponse } from 'msw/http'
import { useProductQuery, useProductsQuery } from '@/features/products/queries'
import type { ProductQuery } from '@/features/products/schemas'
import { server } from '@/mocks/node'
import { apiUrl, settle } from '@/__tests__/helpers'

/** Counts GET /products calls while still answering them from the default handler. */
function countListRequests() {
  const calls: string[] = []
  server.use(
    http.get(apiUrl('/products'), ({ request }) => {
      calls.push(new URL(request.url).search)
    }),
  )
  return calls
}

/** Runs a composable inside a component, so it has an app with Pinia and Pinia Colada. */
function withSetup<T>(composable: () => T, pinia: Pinia = createPinia()): T {
  let result!: T
  const Harness = defineComponent({
    setup() {
      result = composable()
      return () => h('div')
    },
  })
  mount(Harness, { global: { plugins: [pinia, PiniaColada] } })
  return result
}

describe('useProductsQuery', () => {
  it('shares one request between components asking for the same list', async () => {
    const calls = countListRequests()
    const pinia = createPinia()
    withSetup(() => useProductsQuery({ limit: 4 }), pinia)
    withSetup(() => useProductsQuery({ limit: 4 }), pinia)
    await settle()

    expect(calls).toEqual(['?limit=4'])
  })

  it('refetches when a reactive query changes', async () => {
    const calls = countListRequests()
    const query = ref<ProductQuery>({ category: 'shoes' })
    const { data } = withSetup(() => useProductsQuery(query))
    await settle()

    query.value = { category: 'bags' }
    await settle()

    expect(calls).toEqual(['?category=shoes', '?category=bags'])
    expect(data.value?.map((p) => p.category)).toEqual(['bags'])
  })

  it('treats empty filters as no filters', async () => {
    const calls = countListRequests()
    const pinia = createPinia()
    withSetup(() => useProductsQuery({}), pinia)
    withSetup(() => useProductsQuery({ search: undefined, deals: false }), pinia)
    await settle()

    expect(calls).toEqual([''])
  })
})

describe('useProductQuery', () => {
  it('loads one product', async () => {
    const { data, status } = withSetup(() => useProductQuery(3))
    await settle()

    expect(status.value).toBe('success')
    expect(data.value?.id).toBe(3)
  })

  it('ends in an error state with the 404 status', async () => {
    server.use(http.get(apiUrl('/products/:id'), () => HttpResponse.json({}, { status: 404 })))
    const { error, status } = withSetup(() => useProductQuery(42))
    await settle()

    expect(status.value).toBe('error')
    expect(error.value).toMatchObject({ status: 404 })
  })
})
