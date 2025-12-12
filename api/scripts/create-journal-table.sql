-- Create journal table
CREATE TABLE IF NOT EXISTS "journal" (
    "journalId" VARCHAR(255) PRIMARY KEY NOT NULL,
    "userId" VARCHAR(255) NOT NULL,
    "title" VARCHAR(50),
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    FOREIGN KEY ("userId") REFERENCES "user"("userId") ON DELETE CASCADE
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_journal_userId ON "journal"("userId");
CREATE INDEX IF NOT EXISTS idx_journal_createdAt ON "journal"("createdAt");
