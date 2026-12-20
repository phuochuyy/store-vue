import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { PiniaColada } from '@pinia/colada'
import { createHead } from '@unhead/vue/client'

import App from './App.vue'
import router from './router'
import { installErrorHandling, reportError } from './app/error-handling'

async function enableMocking(): Promise<void> {
  if (import.meta.env.VITE_API_MOCKING !== 'true') return
  // Dynamic import: MSW and the mock data are a separate chunk, absent when mocking is off.
  const { startMocking } = await import('./mocks/browser')
  await startMocking()
}

async function bootstrap(): Promise<void> {
  // Start the mock API first, so the first requests do not reach the network.
  await enableMocking()

  const app = createApp(App)
  app.use(createPinia())
  app.use(PiniaColada, { queryOptions: { staleTime: 60_000 } })
  app.use(createHead())
  app.use(router)
  installErrorHandling(app, router)
  app.mount('#app')
}

bootstrap().catch((error: unknown) => reportError(error, 'bootstrap'))
