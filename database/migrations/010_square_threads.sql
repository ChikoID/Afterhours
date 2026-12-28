CREATE TABLE
    square_replies (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        post_id INT UNSIGNED NOT NULL,
        user_id INT UNSIGNED NOT NULL,
        content VARCHAR(1000) NOT NULL,
        moderation_status ENUM ('visible', 'hidden', 'deleted') NOT NULL DEFAULT 'visible',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_square_replies_post (post_id, moderation_status, id),
        INDEX idx_square_replies_owner (user_id, id),
        CONSTRAINT fk_square_reply_post FOREIGN KEY (post_id) REFERENCES square_posts (id) ON DELETE CASCADE,
        CONSTRAINT fk_square_reply_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    ) ENGINE = InnoDB;

CREATE TABLE
    square_post_reports (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        post_id INT UNSIGNED NOT NULL,
        reporter_id INT UNSIGNED NOT NULL,
        reason ENUM ('privacy', 'harassment', 'unsafe', 'other') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        reviewed_at TIMESTAMP NULL DEFAULT NULL,
        UNIQUE KEY uq_square_post_report (post_id, reporter_id),
        INDEX idx_square_post_report_pending (reviewed_at, post_id),
        CONSTRAINT fk_square_post_report_post FOREIGN KEY (post_id) REFERENCES square_posts (id) ON DELETE CASCADE,
        CONSTRAINT fk_square_post_report_user FOREIGN KEY (reporter_id) REFERENCES users (id) ON DELETE CASCADE
    ) ENGINE = InnoDB;

CREATE TABLE
    square_reply_reports (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        reply_id INT UNSIGNED NOT NULL,
        reporter_id INT UNSIGNED NOT NULL,
        reason ENUM ('privacy', 'harassment', 'unsafe', 'other') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        reviewed_at TIMESTAMP NULL DEFAULT NULL,
        UNIQUE KEY uq_square_reply_report (reply_id, reporter_id),
        INDEX idx_square_reply_report_pending (reviewed_at, reply_id),
        CONSTRAINT fk_square_reply_report_reply FOREIGN KEY (reply_id) REFERENCES square_replies (id) ON DELETE CASCADE,
        CONSTRAINT fk_square_reply_report_user FOREIGN KEY (reporter_id) REFERENCES users (id) ON DELETE CASCADE
    ) ENGINE = InnoDB;