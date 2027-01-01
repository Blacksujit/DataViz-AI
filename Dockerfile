# Production image: the static site, served by nginx on port 8080 (Fly.io and self-hosting).
#   docker build -t dataviz-ai . && docker run --rm -p 8080:8080 dataviz-ai
# For development use docker-compose.yml instead (hot reload on port 3000).

FROM node:26-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1:8080/ >/dev/null || exit 1
