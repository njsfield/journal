## Quick Start

```bash
# Set Node version
nvm use

# Install yarn v1
npm i -g yarn

# Install dependencies
yarn

# Start docker, create & seed DBs
docker compose up -d

# Build common types
yarn build

# Start API (terminal 1)
yarn run start:api

# Start web app (terminal 2)
yarn run start:web
```

## Logs

```bash
# follow logs for postgres
docker-compose logs -f postgres
```

## Testing

### API Unit Tests

```bash
yarn test:api
```

### API E2E Tests

Requires API running on port 3000:

```bash
# Terminal 1: API server
yarn start:api

# Terminal 2: Run tests
yarn test:api:e2e
```

### Frontend Cypress Tests

Requires both API (port 3000) and web app (port 4200) running:

```bash
# Terminal 1: Web dev server
yarn start:web

# Terminal 2: Run Cypress
yarn test:web
```
