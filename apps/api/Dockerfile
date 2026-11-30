FROM node:24-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/contract/package.json packages/contract/tsconfig.json ./packages/contract/
COPY apps/api/package.json apps/api/tsconfig.json ./apps/api/

RUN npm ci --workspace=@team-web/contract --workspace=@team-web/api

COPY packages/contract/src ./packages/contract/src
COPY apps/api/src ./apps/api/src

RUN npm run build:contract && npx tsc -b apps/api

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000
ENV HOST=0.0.0.0
ENV DATABASE_PATH=/data/team.sqlite

COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/packages/contract/package.json ./packages/contract/
COPY --from=builder /app/packages/contract/dist ./packages/contract/dist
COPY --from=builder /app/apps/api/package.json ./apps/api/
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/node_modules ./node_modules

RUN mkdir -p /data
EXPOSE 4000

HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:4000/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "apps/api/dist/server.js"]
