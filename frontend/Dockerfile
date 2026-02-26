FROM node:20-slim

ENV DEBIAN_FRONTEND=noninteractive

WORKDIR /app

# Install watchman dependencies (needed by Metro)
RUN apt-get update && apt-get install -y --no-install-recommends \
    watchman \
    && rm -rf /var/lib/apt/lists/* || true

COPY package.json .
RUN npm install --legacy-peer-deps

COPY . .

# Metro bundler port
EXPOSE 8081
# Expo DevTools
EXPOSE 19000
EXPOSE 19001
EXPOSE 19006

CMD ["npx", "expo", "start", "--host", "lan"]
