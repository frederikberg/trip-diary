# syntax=docker/dockerfile:1
FROM oven/bun:1.5.0-alpine@sha256:7e147893b5d516a55e86dddb9e2613c9ff255533f43d88ae870f5fc86e897645 AS base
WORKDIR /app
ENV BUN_RUNTIME_TRANSPILER_CACHE_PATH=0

# Development: dependencies baked in, source mounted by compose.dev.yaml.
FROM base AS dev
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
CMD ["sh", "-c", "bun scripts/build-web.ts && bun --watch src/server/main.ts"]

FROM dev AS build
COPY . .
RUN bun scripts/build-web.ts

# Production: the server needs no packages at runtime; the client is prebuilt.
FROM base AS prod
COPY package.json ./
COPY config ./config
COPY src ./src
COPY --from=build /app/dist ./dist
USER bun
EXPOSE 8080
CMD ["bun", "src/server/main.ts"]
