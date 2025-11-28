-- Seed initial data for the journal database

-- Insert test user
INSERT INTO "user" ("userId")
VALUES ('123')
ON CONFLICT ("userId") DO NOTHING;
