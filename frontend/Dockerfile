FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm \
    HUSKY=0 npm ci --no-audit --no-fund --prefer-offline \
    --fetch-timeout=60000 --fetch-retries=1 --fetch-retry-mintimeout=2000 \
    --foreground-scripts --loglevel=http
COPY . .
ARG VITE_MOCKS=true
ENV VITE_MOCKS=$VITE_MOCKS
RUN npm run build
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
