# StoreVue

An e-commerce storefront built as a single-page app with Vue 3, Vite and TypeScript. Until a backend exists, a mock API runs in the browser.

## Features

- Home, product list, product detail and 404 pages
- Search, category filter and deals, with diacritic-insensitive matching
- Cart saved in `localStorage`, capped at the available stock
- Loading, error (with retry) and empty states on every page
- Page titles, descriptions, canonical links and product structured data
- Accessibility checks with axe, and strict security headers in the Docker image

## Tech stack

Vue 3, TypeScript, Vite, Pinia, Pinia Colada, Valibot, MSW, Vitest, Playwright, ESLint, Prettier, Docker with nginx.

## Getting started

Prerequisites: Node.js 24 (see `.nvmrc`), Yarn 1.22.

```bash
yarn install    # also installs the git hooks
yarn dev        # http://localhost:5173, with the mock API on
```

To run the production image: `docker compose up --build` (http://localhost:8080).

## Running tests

```bash
yarn lint
yarn type-check
yarn test         # unit and component tests
yarn test:e2e     # end-to-end tests against a production build
```

## Project structure

```
src/
├── api/          fetch client
├── app/          error handling
├── components/   generic UI
├── features/     products and cart
├── layout/       header
├── mocks/        mock API (MSW)
├── router/       routes
├── views/        one component per page
└── utils/        helpers
e2e/              Playwright tests
deploy/nginx/     nginx configuration for the Docker image
```

## Documentation

- [Architecture](docs/architecture.md): code layout, data flow, the mock API, accessibility, SEO, error handling
- [Configuration and deployment](docs/deployment.md): environment variables, Docker image, CI
