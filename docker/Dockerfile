# Stage 1: Build frontend SPA (apps/web)
FROM node:22-bookworm-slim AS web-builder
WORKDIR /workspace

RUN corepack enable && corepack prepare pnpm@10.0.0 --activate

COPY package.json pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/package.json
RUN pnpm --filter web install --no-frozen-lockfile

COPY apps/web apps/web
RUN pnpm --filter web build

# Stage 2: Build Rust API (apps/api)
FROM rust:1-bookworm AS api-builder
WORKDIR /workspace

COPY Cargo.toml Cargo.lock ./
COPY apps/api apps/api

# Normalize SQL migrations to LF to avoid SQLx checksum mismatches on Windows checkouts
RUN if [ -d apps/api/migrations ]; then \
      find apps/api/migrations -type f -name '*.sql' -exec sed -i 's/\r$//' {} +; \
    fi

RUN cargo build --release --manifest-path apps/api/Cargo.toml --bin api-local

# Stage 3: Minimal runtime image
FROM debian:bookworm-slim AS runtime
WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/*

COPY --from=api-builder /workspace/target/release/api-local /usr/local/bin/api-local
COPY --from=web-builder /workspace/apps/web/dist /app/static

ENV RUST_LOG=info
ENV PORT=3001
ENV STATIC_DIR=/app/static

EXPOSE 3001
CMD ["/usr/local/bin/api-local"]
