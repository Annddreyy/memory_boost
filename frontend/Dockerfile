FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN HUSKY=0 npm ci --no-audit --no-fund
COPY . .
ARG VITE_MOCKS=true
ENV VITE_MOCKS=$VITE_MOCKS
RUN npm run build
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
