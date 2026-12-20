import { afterAll, afterEach, beforeAll } from 'vitest'
import { server } from '@/mocks/node'
import { releaseHeldRequests } from './helpers'

// Every test talks to the mock API over the network layer; a request without a handler fails.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  releaseHeldRequests()
  server.resetHandlers()
  localStorage.clear()
  sessionStorage.clear()
})
afterAll(() => server.close())
