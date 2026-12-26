# Multi-stage Dockerfile for M/S Dream Solutions Portal

# Stage 1: Dependencies
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package*.json ./
RUN npm ci

# Stage 2: Builder
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
ENV DOCKER_BUILD=1
# Build-time only placeholders so env validation passes during `next build`.
# These are NOT runtime secrets and are not present in the final runner stage.
ENV AUTH_SECRET="docker-build-only-auth-secret-placeholder-32-chars"
ENV CRON_SECRET="docker-build-only-cron-secret-16"
ENV STORAGE_ENCRYPTION_KEY="docker-build-only-storage-encryption-key-32-chars"
ENV PASSWORD_PEPPER="docker-build-only-password-pepper-16"
ENV PIN_PEPPER="docker-build-only-pin-pepper-16-chars"
ENV FIELD_ENCRYPTION_KEY="docker-build-only-field-encryption-key-32-chars"
ENV BLIND_INDEX_KEY="docker-build-only-blind-index-key-16"

RUN npm run build

# Stage 3: Runner
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3005
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Set correct permissions for runtime data directory
RUN mkdir -p /app/data /app/data/storage && chown -R nextjs:nodejs /app/data

# Copy built artifacts from builder stage
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3005

CMD ["node", "server.js"]
