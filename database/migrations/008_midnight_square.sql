CREATE TABLE
    square_topics (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        slug VARCHAR(80) NOT NULL UNIQUE,
        name VARCHAR(100) NOT NULL,
        description VARCHAR(255) NOT NULL,
        sort_order INT UNSIGNED NOT NULL DEFAULT 0,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_square_topics_active_order (is_active, sort_order, id)
    ) ENGINE = InnoDB;

CREATE TABLE
    square_posts (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL,
        topic_id INT UNSIGNED NOT NULL,
        title VARCHAR(120) NOT NULL,
        content TEXT NOT NULL,
        moderation_status ENUM ('visible', 'hidden', 'deleted') NOT NULL DEFAULT 'visible',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_square_posts_topic (topic_id, moderation_status, id),
        INDEX idx_square_posts_public (moderation_status, id),
        INDEX idx_square_posts_owner (user_id, id),
        CONSTRAINT fk_square_post_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        CONSTRAINT fk_square_post_topic FOREIGN KEY (topic_id) REFERENCES square_topics (id) ON DELETE RESTRICT
    ) ENGINE = InnoDB;