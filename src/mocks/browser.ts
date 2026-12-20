import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

/**
 * Starts the in-browser mock API. Loaded by main.ts only when VITE_API_MOCKING is "true",
 * so neither MSW nor the mock data end up in a build that talks to a real backend.
 */
export async function startMocking(): Promise<void> {
  const worker = setupWorker(...handlers)
  await worker.start({
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
    // Requests the mocks do not handle (images, fonts, Vite modules) go to the network as usual.
    onUnhandledFrame: 'bypass',
    quiet: import.meta.env.PROD,
  })
}
