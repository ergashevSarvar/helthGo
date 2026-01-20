-- Add show columns for category tables (PostgreSQL)
ALTER TABLE top_category ADD COLUMN IF NOT EXISTS show integer DEFAULT 0 NOT NULL;
ALTER TABLE category ADD COLUMN IF NOT EXISTS show integer DEFAULT 0 NOT NULL;
ALTER TABLE low_category ADD COLUMN IF NOT EXISTS show integer DEFAULT 0 NOT NULL;
