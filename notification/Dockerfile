FROM node:20-alpine AS builder

WORKDIR /app

# Copy workspace root files
COPY package.json yarn.lock ./
COPY tsconfig.base.json ./

# Copy libs
COPY libs ./libs

# Copy notification
COPY notification ./notification

# Install dependencies
RUN yarn install --frozen-lockfile

# Build notification service
WORKDIR /app/notification
RUN yarn build

# Production image
FROM node:20-alpine

WORKDIR /app

# Copy source files and run with ts-node
COPY --from=builder /app/notification/src ./src
COPY --from=builder /app/notification/package.json ./
COPY --from=builder /app/libs ./libs
COPY --from=builder /app/node_modules ./node_modules

# Create a production tsconfig that doesn't extend from parent
RUN echo '{ \
  "compilerOptions": { \
    "module": "commonjs", \
    "target": "es2021", \
    "esModuleInterop": true, \
    "experimentalDecorators": true, \
    "emitDecoratorMetadata": true, \
    "resolveJsonModule": true, \
    "skipLibCheck": true \
  }, \
  "include": ["src/**/*.ts"], \
  "ts-node": { \
    "transpileOnly": true \
  } \
}' > tsconfig.json

EXPOSE 3002

CMD ["node_modules/.bin/ts-node", "src/main.ts"]
