import { setupServer } from 'msw/node'
import { handlers } from './handlers'

/** The mock API for Vitest. Override a handler in one test with `server.use(...)`. */
export const server = setupServer(...handlers)
