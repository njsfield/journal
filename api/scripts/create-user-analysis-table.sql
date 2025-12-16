-- Create user_analysis table
CREATE TABLE IF NOT EXISTS "user_analysis" (
    "analysisId" VARCHAR(255) PRIMARY KEY NOT NULL,
    "userId" VARCHAR(255) NOT NULL,
    "summary" TEXT NOT NULL,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    FOREIGN KEY ("userId") REFERENCES "user"("userId") ON DELETE CASCADE
);

-- Create index on userId for faster lookups
CREATE INDEX IF NOT EXISTS "idx_user_analysis_userId" ON "user_analysis"("userId");

-- Create index on createdAt for sorting by most recent
CREATE INDEX IF NOT EXISTS "idx_user_analysis_createdAt" ON "user_analysis"("createdAt" DESC);
