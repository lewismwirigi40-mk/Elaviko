FROM node:20-alpine AS base
RUN corepack enable
WORKDIR /app

COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY packages ./packages
COPY apps/web ./apps/web

RUN pnpm install --frozen-lockfile
RUN pnpm --filter @elaviko/db generate
RUN pnpm --filter @elaviko/web build

EXPOSE 3688
CMD ["pnpm", "--filter", "@elaviko/web", "start"]