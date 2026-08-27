# --- build ------------------------------------------------------------------
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Vite inlines env vars at BUILD time, so the API URL is baked into the bundle
# here — it cannot be changed by setting an env var on the running container.
# Override for a different backend:  docker build --build-arg VITE_API_URL=...
ARG VITE_API_URL=http://localhost:8002
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# --- serve ------------------------------------------------------------------
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
