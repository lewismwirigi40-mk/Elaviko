FROM node:20-alpine AS base
RUN corepack enable
WORKDIR /app

COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY packages ./packages
COPY apps/api ./apps/api

RUN pnpm install --frozen-lockfile
RUN pnpm --filter @elaviko/db generate
RUN pnpm --filter @elaviko/api build

EXPOSE 5688
CMD ["pnpm", "--filter", "@elaviko/api", "start"]