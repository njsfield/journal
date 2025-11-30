-- Migration: Add OAuth support with normalized schema
-- user table: core user information
-- googleUser table: Google OAuth-specific data (allows future expansion to other providers)

-- Step 1: Add fields to user table
ALTER TABLE "user"
  ADD COLUMN IF NOT EXISTS "email" VARCHAR(255) UNIQUE,
  ADD COLUMN IF NOT EXISTS "name" VARCHAR(255),
  ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP DEFAULT NOW();

-- Step 2: Create googleUser table for OAuth data
CREATE TABLE IF NOT EXISTS "googleUser" (
  "userId" VARCHAR(255) PRIMARY KEY REFERENCES "user"("userId") ON DELETE CASCADE,
  "googleId" VARCHAR(255) UNIQUE NOT NULL,
  "refreshToken" TEXT,
  "createdAt" TIMESTAMP DEFAULT NOW(),
  "updatedAt" TIMESTAMP DEFAULT NOW()
);

-- Step 3: Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_email ON "user"("email");
CREATE INDEX IF NOT EXISTS idx_googleUser_googleId ON "googleUser"("googleId");

-- Step 4: Update existing user (userId='123') with dummy email if needed
UPDATE "user"
SET "email" = 'user123@example.com',
    "name" = 'Test User'
WHERE "userId" = '123' AND "email" IS NULL;
