## Quick Start

```bash
# Set Node version
nvm use

# Install yarn v1
npm i -g yarn

# Install dependencies
yarn

# Setup environment secrets
# Create api/.env.local with your OAuth credentials
cp api/.env api/.env.local
# Edit api/.env.local and add your GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
# and generate new ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET with:
# node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Start docker, create & seed DBs
docker compose up -d

# Run database migrations
yarn migrate:oauth

# Build common types
yarn build

# Start API (terminal 1)
yarn run start:api

# Start web app (terminal 2)
yarn run start:web
```

## Environment Setup

### Required: api/.env.local

Create `api/.env.local` (gitignored) with your actual secrets:

```bash
# Copy template
cp api/.env api/.env.local
```

Then edit `api/.env.local` and set:

1. **Google OAuth credentials** (from Google Cloud Console)
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`

2. **JWT secrets** (generate new random secrets):
   ```bash
   # Generate ACCESS_TOKEN_SECRET
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

   # Generate REFRESH_TOKEN_SECRET
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

3. **OpenAI API Key** (for journal analysis feature)
   - `OPENAI_API_KEY` - Your OpenAI API key from https://platform.openai.com/api-keys

The `.env` file contains default/placeholder values for version control.
The `.env.local` file (gitignored) overrides with actual secrets.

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
