CREATE DATABASE IF NOT EXISTS afterhours
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE afterhours;

CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    username VARCHAR(40) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    avatar VARCHAR(255) DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS stories (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id INT UNSIGNED NOT NULL,
    title VARCHAR(120) DEFAULT NULL,
    content TEXT NOT NULL,

    visibility ENUM('private', 'public')
        NOT NULL DEFAULT 'private',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_stories_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    INDEX idx_stories_visibility_created (
        visibility,
        created_at
    )
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS story_emotions (
    story_id INT UNSIGNED PRIMARY KEY,

    sadness DECIMAL(4,3) NOT NULL,
    anxiety DECIMAL(4,3) NOT NULL,
    hope DECIMAL(4,3) NOT NULL,
    calmness DECIMAL(4,3) NOT NULL,

    CONSTRAINT chk_sadness
        CHECK (sadness BETWEEN 0 AND 1),

    CONSTRAINT chk_anxiety
        CHECK (anxiety BETWEEN 0 AND 1),

    CONSTRAINT chk_hope
        CHECK (hope BETWEEN 0 AND 1),

    CONSTRAINT chk_calmness
        CHECK (calmness BETWEEN 0 AND 1),

    CONSTRAINT fk_emotions_story
        FOREIGN KEY (story_id)
        REFERENCES stories(id)
        ON DELETE CASCADE
) ENGINE=InnoDB;