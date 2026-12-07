# ecommerce-web

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd) 
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Structure

```
src/
├── main.ts, App.vue     # app entry and shell (header, <RouterView>, back-to-top)
├── assets/              # global CSS
├── api/                 # shared HTTP client (axios)
├── components/          # generic UI with no business logic (BackToTop)
├── features/            # one folder per business domain
│   ├── products/        #   types, api, store, filters, categories, components/
│   └── cart/            #   store
├── layout/              # app-shell pieces that use features (AppHeader)
├── router/              # routes.ts (route table) and index.ts (router instance)
├── utils/               # pure helpers (formatPrice)
└── views/               # one component per route; composes features
```

Dependency rules:

- `features/*` may import from `api/`, `components/`, `utils/` and other features' types/stores, never from `views/`, `layout/` or `router/`.
- `components/` and `utils/` import nothing from `features/`.
- `views/`, `layout/` and `App.vue` compose features.
- Tests live next to the code in `__tests__/` folders; shared test helpers and fixtures are in `src/__tests__/`.

## Project Setup

```sh
yarn install
```

### Compile and Hot-Reload for Development

```sh
yarn dev
```

### Type-Check, Compile and Minify for Production

```sh
yarn build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
yarn test            # run once
yarn test:watch      # watch mode
yarn test:coverage   # with coverage report
```
