import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { msw } from 'msw/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const mocking = env.VITE_API_MOCKING === 'true'

  return {
    plugins: [
      vue(),
      // Serves mockServiceWorker.js in dev and emits it into the build, only when mocking is on.
      mocking && msw({ mode: 'worker-only' }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})
