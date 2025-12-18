-- User notification preferences
CREATE TABLE IF NOT EXISTS "user_preference" (
    "userId" VARCHAR(255) PRIMARY KEY NOT NULL,
    "preference" VARCHAR(50) NOT NULL DEFAULT 'web-app-notification',
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    FOREIGN KEY ("userId") REFERENCES "user"("userId") ON DELETE CASCADE
);

-- Notification tracking for unread status
CREATE TABLE IF NOT EXISTS "user_notification" (
    "notificationId" VARCHAR(255) PRIMARY KEY NOT NULL,
    "userId" VARCHAR(255) NOT NULL,
    "analysisId" VARCHAR(255) NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT FALSE,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "readAt" TIMESTAMP,
    FOREIGN KEY ("userId") REFERENCES "user"("userId") ON DELETE CASCADE,
    FOREIGN KEY ("analysisId") REFERENCES "user_analysis"("analysisId") ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS "idx_user_notification_userId"
    ON "user_notification"("userId");

CREATE INDEX IF NOT EXISTS "idx_user_notification_userId_isRead"
    ON "user_notification"("userId", "isRead");

-- Seed default preferences for existing users
INSERT INTO "user_preference" ("userId", "preference")
SELECT "userId", 'web-app-notification' FROM "user"
ON CONFLICT ("userId") DO NOTHING;
