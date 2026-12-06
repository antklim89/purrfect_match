FROM oven/bun:1.4-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
ARG API_URL
ARG WEB_URL

FROM base AS builder
COPY package.json bun.lock ./
COPY apps/api/package.json ./apps/api/
COPY apps/web/package.json ./apps/web/
COPY packages/shared/package.json ./packages/shared/

RUN --mount=type=cache,target=/root/.bun/install/cache bun install -F @purrfect_match/web --frozen-lockfile --linker hoisted
  

COPY apps/api/ ./apps/api/
COPY apps/web/ ./apps/web/
COPY packages/shared/ ./packages/shared/

WORKDIR /app/apps/web
RUN bun next build --experimental-build-mode compile


FROM base AS runner


COPY --from=builder --chown=bun:bun /app/apps/web/public ./public
RUN mkdir .next
RUN chown bun:bun .next
COPY --from=builder --chown=bun:bun /app/apps/web/.next/standalone ./
COPY --from=builder --chown=bun:bun /app/apps/web/.next/static ./apps/web/.next/static

USER bun

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
CMD ["bun", "./apps/web/server.js"]
