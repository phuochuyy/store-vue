/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the backend API. Defaults to "/api" (same origin). */
  readonly VITE_API_URL?: string
  /** "true" serves the API from in-browser mocks (MSW) instead of a real backend. */
  readonly VITE_API_MOCKING?: 'true' | 'false'
  /** Absolute public URL of the site, used for canonical links. */
  readonly VITE_SITE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
