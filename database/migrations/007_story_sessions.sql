CREATE TABLE
    interactive_story_sessions (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL,
        story_id INT UNSIGNED NOT NULL,
        current_node_key VARCHAR(64) NOT NULL,
        narrative_state JSON NOT NULL,
        status ENUM ('in_progress', 'completed') NOT NULL DEFAULT 'in_progress',
        run_number INT UNSIGNED NOT NULL DEFAULT 1,
        revision INT UNSIGNED NOT NULL DEFAULT 0,
        step_count INT UNSIGNED NOT NULL DEFAULT 0,
        started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        completed_at DATETIME NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_user_story_session (user_id, story_id),
        CONSTRAINT fk_interactive_session_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        CONSTRAINT fk_interactive_session_node FOREIGN KEY (story_id, current_node_key) REFERENCES interactive_story_nodes (story_id, node_key) ON DELETE CASCADE
    );

CREATE TABLE
    interactive_story_steps (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        session_id INT UNSIGNED NOT NULL,
        run_number INT UNSIGNED NOT NULL,
        step_number INT UNSIGNED NOT NULL,
        choice_id INT UNSIGNED NOT NULL,
        choice_label VARCHAR(255) NOT NULL,
        from_node_key VARCHAR(64) NOT NULL,
        to_node_key VARCHAR(64) NOT NULL,
        to_node_title VARCHAR(120) NOT NULL,
        state_before JSON NOT NULL,
        state_after JSON NOT NULL,
        transition_matrix JSON NOT NULL,
        is_ending BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_session_run_step (session_id, run_number, step_number),
        CONSTRAINT fk_interactive_step_session FOREIGN KEY (session_id) REFERENCES interactive_story_sessions (id) ON DELETE CASCADE
    );