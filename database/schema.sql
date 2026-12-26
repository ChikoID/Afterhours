CREATE DATABASE IF NOT EXISTS afterhours CHARACTER
SET
    utf8mb4 COLLATE utf8mb4_unicode_ci;

USE afterhours;

CREATE TABLE
    IF NOT EXISTS users (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(40) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        avatar VARCHAR(255) DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE = InnoDB;

CREATE TABLE
    IF NOT EXISTS stories (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL,
        title VARCHAR(120) NOT NULL,
        content TEXT NOT NULL,
        visibility ENUM ('private', 'public') NOT NULL DEFAULT 'private',
        published_at DATETIME NULL DEFAULT NULL,
        moderation_status ENUM ('visible', 'hidden') NOT NULL DEFAULT 'visible',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_stories_user_visibility (user_id, visibility, id),
        INDEX idx_public_lanterns (visibility, moderation_status, published_at),
        CONSTRAINT fk_stories_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    );

CREATE TABLE
    IF NOT EXISTS story_emotions (
        story_id INT UNSIGNED PRIMARY KEY,
        sadness DECIMAL(4, 3) NOT NULL DEFAULT 0,
        anxiety DECIMAL(4, 3) NOT NULL DEFAULT 0,
        hope DECIMAL(4, 3) NOT NULL DEFAULT 0,
        calmness DECIMAL(4, 3) NOT NULL DEFAULT 0,
        CHECK (sadness BETWEEN 0 AND 1),
        CHECK (anxiety BETWEEN 0 AND 1),
        CHECK (hope BETWEEN 0 AND 1),
        CHECK (calmness BETWEEN 0 AND 1),
        CONSTRAINT fk_emotions_story FOREIGN KEY (story_id) REFERENCES stories (id) ON DELETE CASCADE
    );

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
    );