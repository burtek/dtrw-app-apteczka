# Should be run from the workspace rot using
# docker build -f packages/backend/Dockerfile . 

FROM node:26.14.0-alpine AS build

WORKDIR /app

RUN apk add --no-cache python3 py3-pip build-base
RUN npm i -g corepack
RUN corepack enable

COPY scripts/ ./scripts/
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/backend/package.json ./packages/backend/package.json

RUN corepack install
RUN pnpm install --frozen-lockfile --filter=backend

COPY packages/backend/ ./packages/backend/

RUN pnpm run validate

WORKDIR /app/packages/backend

RUN pnpm build
RUN pnpm assemble

FROM node:26.14.0-alpine AS runtime

ARG COMMIT_SHA=dev

ENV COMMIT_SHA=$COMMIT_SHA NODE_ENV=production DB_MIGRATIONS_FOLDER=/app/drizzle

WORKDIR /app

COPY --from=build /app/packages/backend/.assembled/ ./

ENTRYPOINT ["node", "--enable-source-maps", "dist/index.mjs"]

HEALTHCHECK --interval=30s --timeout=5s --retries=2 --start-period=25s --start-interval=10s \
    CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:4000/health || exit 1
