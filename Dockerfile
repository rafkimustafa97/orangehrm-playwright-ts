FROM mcr.microsoft.com/playwright:v1.65.2-noble

WORKDIR /app

# Install dependencies deterministically using lockfile
COPY package.json package-lock.json ./
RUN npm ci

# Copy framework source files (legacy & reports excluded via .dockerignore)
COPY . .

ENV CI=true
ENV TEST_ENV=staging

CMD ["npx", "playwright", "test"]
