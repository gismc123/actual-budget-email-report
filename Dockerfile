# Actual Budget Email Report - Dockerfile
# Multi-stage build for optimized production image

FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Production image
FROM node:20-alpine

# Set timezone to America/New_York
RUN apk add --no-cache tzdata && \
    cp /usr/share/zoneinfo/America/New_York /etc/localtime && \
    echo "America/New_York" > /etc/timezone && \
    apk del tzdata

# Create app directory
WORKDIR /app

# Copy dependencies from builder
COPY --from=builder /app/node_modules ./node_modules

# Copy application source
COPY package*.json ./
COPY src ./src

# Create directory for Actual Budget cache
RUN mkdir -p /app/actual-data

# Run as non-root user for security
# The node user already has UID 1000, which matches the host user for volume permissions
RUN chown -R node:node /app

USER node

# Set environment variables
ENV NODE_ENV=production
ENV TZ=America/New_York

# Health check
HEALTHCHECK --interval=60s --timeout=10s --start-period=30s --retries=3 \
  CMD node -e "console.log('healthy')" || exit 1

# Entry point
CMD ["node", "src/index.js"]
