# Use Node.js 20 LTS as base image
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm ci

# Builder stage
FROM base AS builder
WORKDIR /app

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules
COPY . .
COPY .env .env

# Set environment to staging
ENV NODE_ENV=staging

# Build the Strapi admin panel
RUN npm run build

# Set environment to staging
ENV NODE_ENV=staging
RUN npm run build

# Staging stage
FROM base AS runner
WORKDIR /app

# Create a non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 strapi

# Set environment to staging
ENV NODE_ENV=staging

# Copy necessary files from builder
COPY --from=builder --chown=strapi:nodejs /app ./

# Create necessary directories with proper permissions
RUN mkdir -p .tmp/data && \
  chown -R strapi:nodejs .tmp

# Switch to non-root user
USER strapi

# Expose Strapi port
EXPOSE 3000

# Set the PORT environment variable
ENV PORT=3000
ENV HOST=0.0.0.0

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/_health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start the application
CMD ["npm", "run", "start"]
