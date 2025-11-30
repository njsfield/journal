# Database Scripts

This directory contains SQL scripts for initializing and migrating the PostgreSQL database.

## Script Types

### Initialization Scripts (auto-run on first startup)
- `init-db.sql` - Creates initial schema (user table)
- `seed-db.sql` - Seeds initial test data

These run automatically when the PostgreSQL container is first created via docker-compose's `/docker-entrypoint-initdb.d/` mount.

### Migration Scripts (manual execution)
- `add-oauth-fields.sql` - Adds OAuth support (user.email, user.name, googleUser table)

## Running Migrations

### Option 1: Via Yarn Script (Easiest)
```bash
# Run specific migration
yarn migrate:oauth

# Or use the generic script runner for any SQL file
yarn db:exec api/scripts/your-script.sql
```

### Option 2: Via Bash Script Directly
```bash
# From project root
./api/scripts/exec-postgres-script.sh api/scripts/add-oauth-fields.sql
```

### Option 3: Via Docker Compose
```bash
# From project root
docker-compose exec postgres psql -U postgres -d journal -f /docker-entrypoint-initdb.d/add-oauth-fields.sql
```

### Option 4: Direct psql Command
```bash
# From project root
docker-compose exec -T postgres psql -U postgres -d journal < api/scripts/add-oauth-fields.sql
```

## Verifying Migrations

### Run a Query Inline
```bash
# Check user table schema
docker-compose exec postgres psql -U postgres -d journal -c "\d \"user\""
```

### Interactive psql Session
```bash
# Connect to database interactively
docker-compose exec -it postgres psql -U postgres -d journal

# Then run queries, for example:
SELECT * FROM "user";

# Exit with \q
```

## Migration: add-oauth-fields.sql

**Purpose**: Add OAuth authentication support with Google

**Changes**:
- Adds `email`, `name`, `createdAt`, `updatedAt` to `user` table
- Creates new `googleUser` table for OAuth-specific data
- Links via foreign key: `googleUser.userId` → `user.userId`

**Schema After Migration**:

```
user table:
- userId (PK, VARCHAR)
- email (UNIQUE, VARCHAR)
- name (VARCHAR)
- createdAt (TIMESTAMP)
- updatedAt (TIMESTAMP)

googleUser table:
- userId (PK, FK to user.userId, VARCHAR)
- googleId (UNIQUE, VARCHAR)
- refreshToken (TEXT)
- createdAt (TIMESTAMP)
- updatedAt (TIMESTAMP)
```

**Why Separate Tables?**
- Normalizes OAuth provider data (can add facebookUser, githubUser later)
- Keeps core user table clean
- Allows one user to link multiple OAuth providers

## Rollback (if needed)

To rollback the OAuth migration:
```sql
DROP TABLE IF EXISTS "googleUser";
ALTER TABLE "user"
  DROP COLUMN IF EXISTS "email",
  DROP COLUMN IF EXISTS "name",
  DROP COLUMN IF EXISTS "createdAt",
  DROP COLUMN IF EXISTS "updatedAt";
```

## Future Migrations

When adding new migrations:
1. Create a new `.sql` file in this directory
2. Name it descriptively (e.g., `add-user-preferences.sql`)
3. Document it in this README
4. Add a yarn script in root `package.json` if needed
5. Test on local database before production
