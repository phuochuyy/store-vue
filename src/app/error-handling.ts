import type { App } from 'vue'
import type { Router } from 'vue-router'

export const CHUNK_RELOAD_KEY = 'chunk-reload'

/**
 * The one place errors are reported. It only logs for now: plug an error tracker
 * (e.g. Sentry) in here later, and every caller gets it.
 */
export function reportError(error: unknown, context?: string): void {
  console.error(context ? `[${context}]` : '[error]', error)
}

/** True for a failed `import()` of a route chunk, which happens after a new deploy. */
export function isChunkLoadError(error: unknown): boolean {
  return (
    error instanceof Error &&
    /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed/i.test(
      error.message,
    )
  )
}

/**
 * Reports uncaught component errors, and reloads the page once when a route chunk is
 * missing after a deploy. A sessionStorage flag stops a reload loop if the chunk is
 * really gone; it is cleared after the next successful navigation.
 */
export function installErrorHandling(app: App, router: Router, storage: Storage = sessionStorage) {
  app.config.errorHandler = (error, _instance, info) => reportError(error, `vue: ${info}`)

  router.onError((error, to) => {
    if (isChunkLoadError(error) && !storage.getItem(CHUNK_RELOAD_KEY)) {
      storage.setItem(CHUNK_RELOAD_KEY, '1')
      window.location.assign(to.fullPath)
      return
    }
    reportError(error, 'router')
  })

  router.afterEach((_to, _from, failure) => {
    if (!failure) storage.removeItem(CHUNK_RELOAD_KEY)
  })
}
