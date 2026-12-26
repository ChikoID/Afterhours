USE afterhours;

CREATE TABLE
    IF NOT EXISTS sessions (
        token_hash CHAR(64) CHARACTER
        SET
            ascii COLLATE ascii_bin PRIMARY KEY,
            user_id INT UNSIGNED NOT NULL,
            expires_at DATETIME NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_sessions_user_id (user_id),
            INDEX idx_sessions_expires_at (expires_at),
            CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    );