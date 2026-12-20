# Configuration and deployment

Build-time settings, the Docker image and CI.

## Configuration

Vite reads these at **build time**. See [`.env.example`](../.env.example); `yarn dev` uses [`.env.development`](../.env.development). Put local overrides in `.env.local`, which git ignores.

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

## Deployment

The [`Dockerfile`](../Dockerfile) builds the app with Node, then serves `dist/` with nginx ([`deploy/nginx/default.conf.template`](../deploy/nginx/default.conf.template)):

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

[`.github/workflows/ci.yml`](../.github/workflows/ci.yml) runs on every pull request:

1. **quality**: lint, format check, type check, unit tests;
2. **e2e**: Playwright on desktop and mobile against `vite preview`;
3. **docker**: builds the image, starts it, then runs the whole Playwright suite against nginx. This also checks the security headers and that the app works under the CSP.
