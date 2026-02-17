FROM node:20-bullseye-slim

# Install Chromium and fonts
RUN apt-get update && apt-get install -y --no-install-recommends \
  chromium \
  fonts-liberation \
  ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /work

# Copy package manifests first for caching
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

# Copy source
COPY . .

# Ensure output directories
RUN mkdir -p /work/output /work/run

ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

CMD ["npx", "tsx", "scripts/render.ts"]
