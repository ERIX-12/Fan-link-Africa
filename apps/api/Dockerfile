FROM node:22-alpine AS build
WORKDIR /workspace
RUN corepack enable
COPY package.json pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
RUN pnpm install --filter @fanlink/api... --no-frozen-lockfile
COPY apps/api apps/api
RUN pnpm --filter @fanlink/api prisma:generate
RUN pnpm --filter @fanlink/api build

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /workspace
RUN corepack enable
COPY --from=build /workspace/package.json ./package.json
COPY --from=build /workspace/pnpm-workspace.yaml ./pnpm-workspace.yaml
COPY --from=build /workspace/node_modules ./node_modules
COPY --from=build /workspace/apps/api ./apps/api
WORKDIR /workspace/apps/api
EXPOSE 4000
CMD ["sh", "-c", "pnpm prisma:migrate:deploy && pnpm start"]
