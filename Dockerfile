FROM node:24-alpine AS builder

WORKDIR /build

ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:24-alpine AS runtime

ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=8080 \
    NEXT_TELEMETRY_DISABLED=1

RUN addgroup -S -g 10001 app \
    && adduser -S -D -H -u 10001 -G app app \
    && rm -rf \
        /usr/local/lib/node_modules/npm \
        /usr/local/bin/npm \
        /usr/local/bin/npx

WORKDIR /app

COPY --from=builder --chown=app:app /build/.next/standalone ./
COPY --from=builder --chown=app:app /build/.next/static ./.next/static
COPY --from=builder --chown=app:app /build/public ./public

RUN mkdir -p /app/.next/cache \
    && chown app:app /app/.next/cache

USER 10001:10001

EXPOSE 8080

CMD ["node", "server.js"]
