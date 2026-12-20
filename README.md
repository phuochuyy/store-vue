# StoreVue

E-commerce storefront: a front-end-only single-page app built with Vue 3, Vite, TypeScript, Pinia and Pinia Colada.

The build is plain static files (HTML, JS, CSS). The data comes from a backend API. Until that backend exists, a mock API runs inside the browser ([MSW](https://mswjs.io)), so you can work on the UI without any server.

"StoreVue" is a placeholder brand: change it in [`src/config/app.ts`](src/config/app.ts).

## Requirements

- Node.js 24 (see [`.nvmrc`](.nvmrc); `^22.22.1 || >=24` is supported)
- Yarn 1.22

## Getting started

```sh
nvm use
yarn install   # also installs the git hooks
yarn dev       # http://localhost:5173, with the mock API on
```

## Scripts

| Command                             | What it does                                                        |
| ----------------------------------- | ------------------------------------------------------------------- |
| `yarn dev`                          | Development server with hot reload                                  |
| `yarn build`                        | Type-check, then build into `dist/`                                 |
| `yarn preview`                      | Serves `dist/` locally                                              |
| `yarn lint` / `yarn lint:fix`       | ESLint (Vue, TypeScript, accessibility)                             |
| `yarn format` / `yarn format:check` | Prettier                                                            |
| `yarn type-check`                   | `vue-tsc` over the app, tests and config files                      |
| `yarn test` / `yarn test:watch`     | Unit and component tests (Vitest)                                   |
| `yarn test:e2e`                     | End-to-end tests (Playwright): builds with the mock API, then tests |

Before each commit, the git hook runs ESLint and Prettier on the staged files.

## Project structure

```
src/
├── main.ts, App.vue        # entry point (starts the mock API when enabled) and app shell
├── config/app.ts           # brand name, description, site URL
├── app/error-handling.ts   # reportError(), stale-deploy chunk reload
├── assets/main.css         # design tokens (CSS variables) and global styles
├── api/client.ts           # fetch wrapper: base URL, query, JSON, timeout, ApiError
├── mocks/                  # mock API (MSW): handlers, data, browser and test setups
├── components/             # generic UI with no business logic (QueryState, BackToTop)
├── composables/            # usePageMeta (title, description, canonical, robots)
├── features/               # one folder per business domain
│   ├── products/           #   schemas, api, queries, filters, categories, components/
│   └── cart/               #   store (saved to localStorage)
├── layout/                 # AppHeader
├── router/                 # routes.ts (route table) and index.ts (router instance)
├── utils/                  # pure helpers: formatPrice, image URLs
└── views/                  # one component per route; composes features
e2e/                        # Playwright: flows, SEO, accessibility, security headers
deploy/nginx/               # nginx config for the Docker image
```

Dependency rules:

- `features/*` may import from `api/`, `components/`, `utils/`, `config/` and other features, never from `views/`, `layout/` or `router/`.
- `components/` and `utils/` import nothing from `features/`.
- `views/`, `layout/` and `App.vue` compose features.
- Tests live next to the code in `__tests__/` folders; shared helpers and fixtures are in `src/__tests__/`.

## Data flow

```
view ── useProductsQuery() ──▶ features/products/api.ts ──▶ api/client.ts ──▶ fetch /api/...
        (Pinia Colada:            (validates the response       (base URL,          │
         cache, loading,           with the Valibot schema)      timeout,            ▼
         error, refetch)                                         ApiError)    real backend
                                                                              or MSW mock
```

- **Types come from schemas.** `features/products/schemas.ts` defines the Valibot schemas; the TypeScript types are inferred from them. Every API response is checked with `v.parse`, so a backend that sends the wrong shape fails loudly at the boundary instead of deep inside a component.
- **Queries** (`features/products/queries.ts`) wrap the API calls with [Pinia Colada](https://pinia-colada.esm.dev): results are cached for a minute and shared between components, requests are cancelled when no longer needed, and each page gets `status`, `error` and `refetch()`.
- **Every page handles loading, error (with Retry) and empty states** through `components/QueryState.vue`. A product that does not exist (`404`) shows "Product not found".
- **The cart** is a Pinia store saved to `localStorage`. Saved data is validated when read back, and bad data is dropped.

## The mock API

`src/mocks/handlers.ts` is the mock backend. It also documents what the front-end expects from the real API:

| Request                 | Response                                                                               |
| ----------------------- | -------------------------------------------------------------------------------------- |
| `GET /api/products`     | `Product[]`. Query: `search`, `category`, `deals=1`, `limit` (1–100). Bad query: `400` |
| `GET /api/products/:id` | `Product`, or `404` when it does not exist                                             |

- In the browser (`yarn dev`, or a build with `VITE_API_MOCKING=true`), `main.ts` starts a service worker that answers these requests. MSW and the mock data are loaded with a dynamic `import()`, so a build with mocking off contains neither.
- In unit tests, `src/__tests__/setup.ts` runs the same handlers in Node. Tests use the real `fetch`, client and schemas. To change one answer for a test, use `server.use(...)` or the helpers `failApi()` and `holdApi()` in `src/__tests__/helpers.ts`, then `await settle()` to wait for the requests.
- To add an endpoint: add the schema and the API function in the feature, then a handler in `handlers.ts`.

### Switching to a real backend

1. Build with `VITE_API_MOCKING=false` and `VITE_API_URL` set to the API (for example `https://api.example.com` or `/api`).
2. If the API is on another origin, allow it in the CSP: run the container with `API_ORIGIN=https://api.example.com`. The backend must also allow this site with CORS.
3. If the real API differs from the mock, update the schemas first: the type checker then shows every place to fix.

## Configuration

Vite reads these at **build time**. See [`.env.example`](.env.example); `yarn dev` uses [`.env.development`](.env.development). Put local overrides in `.env.local`, which git ignores.

| Variable           | Purpose                                                    | Default |
| ------------------ | ---------------------------------------------------------- | ------- |
| `VITE_API_URL`     | Base URL of the API                                        | `/api`  |
| `VITE_API_MOCKING` | `true` serves the API from the in-browser mock             | off     |
| `VITE_SITE_URL`    | Absolute site URL, for canonical links and structured data | origin  |

The Docker image reads these at **start-up** to fill in the Content-Security-Policy:

| Variable       | Purpose                             | Default                       |
| -------------- | ----------------------------------- | ----------------------------- |
| `API_ORIGIN`   | API origin when it is not this site | empty                         |
| `IMAGE_ORIGIN` | Where product images come from      | `https://images.unsplash.com` |

## Styling and accessibility

- Colours, radii and shadows are CSS variables in `src/assets/main.css`. Components use the variables, never raw values. Text colours meet WCAG AA contrast.
- The header adapts to small screens (search moves to its own row). There is a "Skip to content" link, and form fields have labels.
- Product images go through `ProductImage`. It sets `width`/`height` (no layout shift), `srcset`/`sizes` for image hosts that can resize (`utils/image.ts`), lazy loading, and a placeholder when the image fails.
- ESLint checks accessibility rules, and the E2E suite runs [axe](https://github.com/dequelabs/axe-core) on every page type.

## SEO in a single-page app

Each page sets its title, description, canonical link and `robots` with `usePageMeta()` (built on [Unhead](https://unhead.unjs.io)). Search results and error pages are `noindex`. Product pages add `Product` structured data. Google runs JavaScript, so it sees these.

What a single-page app **cannot** do:

- **Link previews** (Facebook, Zalo, Slack…) read the raw HTML without running JavaScript, so they see only the defaults in `index.html`.
- **A real `404` status**: the server answers `200` with `index.html` for every route, and the app then shows "not found". The `noindex` tag keeps those pages out of search results.

If these matter later, add **prerendering** at build time (for example `vite-ssg`). The output is still static files, and nothing else in this setup changes.

## Error handling

- `reportError()` in `src/app/error-handling.ts` receives uncaught component and router errors. It only logs for now: connect an error tracker such as Sentry there.
- After a new deploy, an open tab may ask for a JavaScript chunk that no longer exists. The router then reloads the page once; a `sessionStorage` flag prevents a reload loop.

## Deployment

The [`Dockerfile`](Dockerfile) builds the app with Node, then serves `dist/` with nginx ([`deploy/nginx/default.conf.template`](deploy/nginx/default.conf.template)):

- every unknown path falls back to `index.html` (client-side routing), but a missing `/assets/` file is a real `404`;
- hashed `/assets/` files are cached for a year, and everything else is revalidated;
- gzip, and security headers: a strict CSP (`script-src 'self'`), `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`. Turn on HSTS once the site is HTTPS-only.

```sh
docker compose up --build   # http://localhost:8080, with the mock API

# against a real backend:
docker build --build-arg VITE_API_MOCKING=false --build-arg VITE_API_URL=https://api.example.com \
  --build-arg VITE_SITE_URL=https://shop.example.com --tag storevue .
docker run -p 8080:80 -e API_ORIGIN=https://api.example.com storevue
```

The image builds with the mock API **on** by default, because there is no backend yet.

## Continuous integration

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every pull request:

1. **quality**: lint, format check, type check, unit tests;
2. **e2e**: Playwright on desktop and mobile against `vite preview`;
3. **docker**: builds the image, starts it, then runs the whole Playwright suite against nginx. This also checks the security headers and that the app works under the CSP.

## Recommended IDE setup

[VS Code](https://code.visualstudio.com/) with [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar), [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) and [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode). Install [Vue.js devtools](https://devtools.vuejs.org/) in the browser to inspect components, Pinia stores and Pinia Colada queries.
