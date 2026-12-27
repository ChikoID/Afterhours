USE afterhours;

ALTER TABLE stories
ADD COLUMN published_at DATETIME NULL DEFAULT NULL,
ADD COLUMN moderation_status ENUM ('visible', 'hidden') NOT NULL DEFAULT 'visible',
ADD INDEX idx_public_lanterns (visibility, moderation_status, published_at);