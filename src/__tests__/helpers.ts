import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia, type Pinia } from 'pinia'
import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import type { Component } from 'vue'
import { routes } from '@/router/routes'

export function createTestRouter(): Router {
  return createRouter({ history: createMemoryHistory(), routes })
}

export function createTestPinia(): Pinia {
  const pinia = createPinia()
  setActivePinia(pinia)
  return pinia
}

/** A promise you resolve or reject by hand, for testing pending states. */
export function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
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

/** Mounts a component with a real router (at `route`) and a fresh Pinia. */
export async function mountWithPlugins(
  component: Component,
  { route = '/', props = {} }: { route?: string; props?: Record<string, unknown> } = {},
) {
  await preloadLazyRoutes()
  const pinia = createTestPinia()
  const router = createTestRouter()
  await router.push(route)
  await router.isReady()
  const wrapper = mount(component, { props, global: { plugins: [pinia, router] } })
  return { wrapper, router, pinia }
}
