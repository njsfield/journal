FROM node:20-alpine AS builder

WORKDIR /app

# Copy workspace root files
COPY package.json yarn.lock ./
COPY tsconfig.base.json ./

# Copy libs
COPY libs ./libs

# Copy event-consumer
COPY event-consumer ./event-consumer

# Install dependencies
RUN yarn install --frozen-lockfile

# Build libs first
WORKDIR /app/libs/data-access/postgres
RUN yarn build

# Build consumer
WORKDIR /app/event-consumer
RUN yarn build

# Production image
FROM node:20-alpine

WORKDIR /app

# Copy built artifacts
COPY --from=builder /app/event-consumer/dist ./dist
COPY --from=builder /app/event-consumer/package.json ./
COPY --from=builder /app/libs ./libs
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 3001

CMD ["node", "dist/main.js"]
