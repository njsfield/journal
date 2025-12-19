-- Drop table if exists to recreate
DROP TABLE IF EXISTS user_prompts;

-- Create user_prompts table
CREATE TABLE user_prompts (
  "promptId" VARCHAR(255) PRIMARY KEY,
  "userId" VARCHAR(255) NOT NULL,
  "prompt" TEXT NOT NULL,
  "acknowledgedAt" TIMESTAMP,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("userId") REFERENCES "user"("userId") ON DELETE CASCADE
);

-- Create index for faster lookups
CREATE INDEX idx_user_prompts_user_id ON user_prompts("userId");
CREATE INDEX idx_user_prompts_created_at ON user_prompts("createdAt" DESC);

-- Grant permissions
GRANT SELECT, INSERT, UPDATE ON user_prompts TO postgres;

SELECT 'user_prompts table created successfully' AS status;
