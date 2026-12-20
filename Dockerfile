# syntax=docker/dockerfile:1

# ---- Build: compile the SPA into static files ----
FROM node:24-alpine AS build
WORKDIR /app

# No .git in the image: do not try to install git hooks.
ENV SKIP_INSTALL_SIMPLE_GIT_HOOKS=1

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .

# Vite bakes these into the bundle at build time.
# VITE_API_MOCKING defaults to true while there is no backend: set it to false for a real API.
ARG VITE_API_URL=/api
ARG VITE_API_MOCKING=true
ARG VITE_SITE_URL=
ENV VITE_API_URL=$VITE_API_URL \
    VITE_API_MOCKING=$VITE_API_MOCKING \
    VITE_SITE_URL=$VITE_SITE_URL

RUN yarn build

# ---- Serve: nginx with only the static files ----
FROM nginx:stable-alpine

# Filled into the Content-Security-Policy when the container starts (see the template).
# API_ORIGIN: the backend origin when it is not this site, e.g. https://api.example.com.
ENV API_ORIGIN="" \
    IMAGE_ORIGIN="https://images.unsplash.com"

COPY deploy/nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
