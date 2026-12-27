USE afterhours;

CREATE TABLE
    IF NOT EXISTS story_memories (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL,
        story_id INT UNSIGNED NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_user_memory (user_id, story_id),
        INDEX idx_user_memory (user_id, id),
        CONSTRAINT fk_memory_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        CONSTRAINT fk_memory_story FOREIGN KEY (story_id) REFERENCES stories (id) ON DELETE CASCADE
    );

CREATE TABLE
    IF NOT EXISTS story_supports (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        story_id INT UNSIGNED NOT NULL,
        sender_id INT UNSIGNED NOT NULL,
        kind ENUM ('heard', 'together', 'warmth', 'time', 'peace') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_story_support (story_id, sender_id),
        CONSTRAINT fk_support_story FOREIGN KEY (story_id) REFERENCES stories (id) ON DELETE CASCADE,
        CONSTRAINT fk_support_sender FOREIGN KEY (sender_id) REFERENCES users (id) ON DELETE CASCADE
    );