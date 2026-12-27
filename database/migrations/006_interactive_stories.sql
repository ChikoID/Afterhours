CREATE TABLE
    interactive_stories (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        slug VARCHAR(80) NOT NULL UNIQUE,
        title VARCHAR(120) NOT NULL,
        description TEXT NOT NULL,
        theme ENUM (
            'heartbreak',
            'friendship',
            'loneliness',
            'self-discovery'
        ) NOT NULL,
        start_node_key VARCHAR(64) NOT NULL,
        initial_state JSON NOT NULL,
        is_published BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );

CREATE TABLE
    interactive_story_nodes (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        story_id INT UNSIGNED NOT NULL,
        node_key VARCHAR(64) NOT NULL,
        title VARCHAR(120) NOT NULL,
        narrative TEXT NOT NULL,
        is_ending BOOLEAN NOT NULL DEFAULT FALSE,
        UNIQUE KEY uq_story_node (story_id, node_key),
        CONSTRAINT fk_node_story FOREIGN KEY (story_id) REFERENCES interactive_stories (id) ON DELETE CASCADE
    );

CREATE TABLE
    interactive_story_choices (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        story_id INT UNSIGNED NOT NULL,
        from_node_key VARCHAR(64) NOT NULL,
        to_node_key VARCHAR(64) NOT NULL,
        label VARCHAR(255) NOT NULL,
        transition_matrix JSON NOT NULL,
        sort_order INT UNSIGNED NOT NULL DEFAULT 1,
        UNIQUE KEY uq_story_choice_order (story_id, from_node_key, sort_order),
        CONSTRAINT fk_choice_from_node FOREIGN KEY (story_id, from_node_key) REFERENCES interactive_story_nodes (story_id, node_key) ON DELETE CASCADE,
        CONSTRAINT fk_choice_to_node FOREIGN KEY (story_id, to_node_key) REFERENCES interactive_story_nodes (story_id, node_key) ON DELETE CASCADE
    );