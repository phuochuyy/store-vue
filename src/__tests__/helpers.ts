import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia, type Pinia } from 'pinia'
import { PiniaColada } from '@pinia/colada'
import { createHead } from '@unhead/vue/client'
import { http, HttpResponse } from 'msw/http'
import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import type { Component } from 'vue'
import { API_BASE_URL } from '@/api/client'
import { server } from '@/mocks/node'
import { routes } from '@/router/routes'

export function createTestRouter(): Router {
  return createRouter({ history: createMemoryHistory(), routes })
}

export function createTestPinia(): Pinia {
  const pinia = createPinia()
  setActivePinia(pinia)
  return pinia
}

/**
 * Loads every lazy route component up front. Otherwise a navigation started by a
 * click is still waiting on `import()` when `flushPromises()` returns.
 */
function preloadLazyRoutes(): Promise<unknown[]> {
  return Promise.all(
    routes.map((route) =>
      typeof route.component === 'function' ? (route.component as () => Promise<unknown>)() : null,
    ),
  )
}

/** Mounts a component with a real router (at `route`), a fresh Pinia, Pinia Colada and Unhead. */
export async function mountWithPlugins(
  component: Component,
  { route = '/', props = {} }: { route?: string; props?: Record<string, unknown> } = {},
) {
  await preloadLazyRoutes()
  const pinia = createTestPinia()
  const router = createTestRouter()
  const head = createHead()
  await router.push(route)
  await router.isReady()
  const wrapper = mount(component, {
    props,
    global: { plugins: [pinia, PiniaColada, head, router] },
  })
  return { wrapper, router, pinia, head }
}

/** Full URL of an API path, for `server.use(http.get(apiUrl('/products'), ...))`. */
export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`
}

/** Makes GET `path` fail with `status` until the returned `recover()` is called. */
export function failApi(path: string, status = 500) {
  let failing = true
  server.use(
    http.get(apiUrl(path), () =>
      failing ? HttpResponse.json({ message: 'Server error' }, { status }) : undefined,
    ),
  )
  return {
    recover() {
      failing = false
    },
  }
}

// Requests the mock API is still answering, so tests can wait for the network to go quiet.
let inFlight = 0
server.events.on('request:start', () => inFlight++)
server.events.on('request:end', () => inFlight--)

/**
 * Waits until no mock API request is in flight and the UI has caught up.
 * `flushPromises()` alone is not enough: a fetch through MSW takes several macrotasks.
 */
export async function settle(): Promise<void> {
  let quietTicks = 0
  for (let i = 0; i < 100 && quietTicks < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0))
    await flushPromises()
    quietTicks = inFlight === 0 ? quietTicks + 1 : 0
  }
}

const holds = new Set<() => void>()

/** Lets every held request go; called after each test so none is left hanging. */
export function releaseHeldRequests(): void {
  for (const release of holds) release()
  holds.clear()
}

/** Keeps GET `path` pending until `release()` is called, for testing loading states. */
export function holdApi(path: string) {
  let release!: () => void
  const released = new Promise<void>((resolve) => (release = resolve))
  holds.add(release)
  server.use(
    http.get(apiUrl(path), async () => {
      await released
      return undefined
    }),
  )
  return { release }
}
