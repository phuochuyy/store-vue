import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { CHUNK_RELOAD_KEY, installErrorHandling, isChunkLoadError } from '@/app/error-handling'

const chunkError = () =>
  new TypeError('Failed to fetch dynamically imported module: /assets/Page-abc.js')

function setup() {
  let fail = true
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      {
        path: '/lazy',
        component: () =>
          fail ? Promise.reject(chunkError()) : Promise.resolve({ template: '<p />' }),
      },
    ],
  })
  const app = createApp({ template: '<div />' })
  installErrorHandling(app, router)
  return { app, router, recover: () => (fail = false) }
}

describe('isChunkLoadError', () => {
  it.each([
    ['Chrome', 'Failed to fetch dynamically imported module: /a.js'],
    ['Firefox', 'error loading dynamically imported module: /a.js'],
    ['Safari', 'Importing a module script failed.'],
  ])('recognises the %s message', (_browser, message) => {
    expect(isChunkLoadError(new TypeError(message))).toBe(true)
  })

  it('ignores other errors', () => {
    expect(isChunkLoadError(new Error('boom'))).toBe(false)
    expect(isChunkLoadError('Failed to fetch dynamically imported module')).toBe(false)
  })
})

describe('installErrorHandling', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('reports component errors', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { app } = setup()

    app.config.errorHandler!(new Error('boom'), null, 'render function')

    expect(log).toHaveBeenCalledWith('[vue: render function]', expect.any(Error))
  })

  it('reloads once when a route chunk is missing, then gives up', async () => {
    const assign = vi.fn()
    vi.stubGlobal('location', { ...window.location, assign })
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { router } = setup()
    await router.push('/')

    await router.push('/lazy').catch(() => {})
    expect(assign).toHaveBeenCalledWith('/lazy')
    expect(sessionStorage.getItem(CHUNK_RELOAD_KEY)).toBe('1')

    // After the reload the chunk is still missing: report it instead of looping.
    await router.push('/lazy').catch(() => {})
    expect(assign).toHaveBeenCalledTimes(1)
    expect(log).toHaveBeenCalledWith('[router]', expect.any(TypeError))
  })

  it('clears the reload flag after a successful navigation', async () => {
    const { router, recover } = setup()
    sessionStorage.setItem(CHUNK_RELOAD_KEY, '1')

    recover()
    await router.push('/lazy')

    expect(sessionStorage.getItem(CHUNK_RELOAD_KEY)).toBeNull()
  })
})
