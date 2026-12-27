USE afterhours;

CREATE TABLE
    IF NOT EXISTS story_reports (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        story_id INT UNSIGNED NOT NULL,
        reporter_id INT UNSIGNED NOT NULL,
        reason ENUM ('privacy', 'harassment', 'unsafe', 'other') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_report_story FOREIGN KEY (story_id) REFERENCES stories (id) ON DELETE CASCADE,
        CONSTRAINT fk_report_user FOREIGN KEY (reporter_id) REFERENCES users (id) ON DELETE CASCADE,
        UNIQUE KEY uq_story_report (story_id, reporter_id)
    ) ENGINE = InnoDB;
