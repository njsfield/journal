-- Initialize the journal database schema

-- Create user table
CREATE TABLE IF NOT EXISTS "user" (
    "userId" VARCHAR(255) PRIMARY KEY NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_user_userId ON "user"("userId");
