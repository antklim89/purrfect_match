FROM oven/bun:1.4-slim AS base
WORKDIR /app

COPY package.json bun.lock ./
COPY apps/api/package.json ./apps/api/
COPY packages/shared/package.json ./packages/shared/

RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile --production
    
RUN --mount=type=cache,target=/root/.bun/install/cache bun add sharp --linker hoisted

COPY apps/api/ ./apps/api/
COPY packages/shared/ ./packages/shared/

WORKDIR /app/apps/api
RUN bun build ./src/app.ts --external=sharp --outfile=out/app.js --target=bun
RUN bun build ./src/migrate.ts --outfile out/migrate.js --target bun 
RUN bun build ./src/seed/index.ts --outfile out/seed.js --target bun 



FROM oven/bun:1.4-slim AS start
WORKDIR /app

COPY --from=base --chown=bun:bun /app/apps/api/out/ ./
COPY --from=base --chown=bun:bun /app/apps/api/db/migrations/ ./db/migrations/
COPY --from=base --chown=bun:bun /app/apps/api/media/ ./media/

COPY --from=base --chown=bun:bun /app/node_modules/@img/ ./node_modules/@img/
COPY --from=base --chown=bun:bun /app/node_modules/detect-libc/ ./node_modules/detect-libc/
COPY --from=base --chown=bun:bun /app/node_modules/semver/ ./node_modules/semver/
COPY --from=base --chown=bun:bun /app/node_modules/sharp/ ./node_modules/sharp/

ENV NODE_ENV=production
USER bun
EXPOSE 3000/tcp

ENTRYPOINT ["bun", "./app.js"]