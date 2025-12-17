FROM node:20-alpine AS builder

# Build argument for API URL
ARG VITE_API_URL=http://localhost:3000

WORKDIR /app

# Copy workspace root files
COPY package.json yarn.lock ./
COPY tsconfig.base.json ./

# Copy web package.json
COPY web/package.json web/

# Install dependencies
RUN yarn install --frozen-lockfile

# Copy web source
COPY web ./web

# Build web app with API URL
WORKDIR /app/web
ENV VITE_API_URL=${VITE_API_URL}
RUN yarn build

# Production image with nginx
FROM nginx:alpine

# Copy built static files
COPY --from=builder /app/dist/web /usr/share/nginx/html

# Copy nginx configuration
COPY web/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
