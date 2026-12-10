# Should be run from the workspace rot using
# docker build -f packages/frontend/Dockerfile . 

FROM node:26.15.0-slim AS build

WORKDIR /app

RUN npm i -g corepack
RUN corepack enable

COPY scripts/ ./scripts/
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/frontend/package.json ./packages/frontend/package.json

RUN corepack install
RUN pnpm install --frozen-lockfile --filter=frontend

COPY packages/frontend/ ./packages/frontend/

RUN pnpm run validate

WORKDIR /app/packages/frontend

ARG COMMIT_SHA=dev
ENV VITE_COMMIT=$COMMIT_SHA

RUN pnpm build

FROM nginx:1.31.11-alpine AS runtime

# envsubst trick to escape nginx variables
ENV DOLLAR='$'

COPY packages/frontend/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/packages/frontend/dist/ /usr/share/nginx/html/

HEALTHCHECK --interval=30s --timeout=5s --retries=2 --start-period=5s --start-interval=5s \
    CMD curl -f http://localhost/
