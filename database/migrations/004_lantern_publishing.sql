ALTER TABLE stories
ADD COLUMN published_at DATETIME NULL DEFAULT NULL,
ADD COLUMN moderation_status ENUM ('visible', 'hidden') NOT NULL DEFAULT 'visible',
ADD INDEX idx_public_lanterns (visibility, moderation_status, published_at);

CREATE TABLE
    story_reports (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        story_id INT UNSIGNED NOT NULL,
        reporter_id INT UNSIGNED NOT NULL,
        reason ENUM ('privacy', 'harassment', 'unsafe', 'other') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_report_story FOREIGN KEY (story_id) REFERENCES stories (id) ON DELETE CASCADE,
        CONSTRAINT fk_report_user FOREIGN KEY (reporter_id) REFERENCES users (id) ON DELETE CASCADE,
        UNIQUE KEY uq_story_report (story_id, reporter_id)
    );