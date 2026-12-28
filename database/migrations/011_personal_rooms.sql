CREATE TABLE
    personal_rooms (
        user_id INT UNSIGNED PRIMARY KEY,
        stardust INT UNSIGNED NOT NULL DEFAULT 50,
        moonlight INT UNSIGNED NOT NULL DEFAULT 20,
        warmth INT UNSIGNED NOT NULL DEFAULT 10,
        revision INT UNSIGNED NOT NULL DEFAULT 0,
        last_settled_at DATETIME (3) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_personal_room_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        CONSTRAINT chk_room_stardust_balance CHECK (stardust <= 1000000),
        CONSTRAINT chk_room_moonlight_balance CHECK (moonlight <= 1000000),
        CONSTRAINT chk_room_warmth_balance CHECK (warmth <= 1000000)
    ) ENGINE = InnoDB;

CREATE TABLE
    room_decorations (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        slug VARCHAR(80) NOT NULL UNIQUE,
        name VARCHAR(100) NOT NULL,
        description VARCHAR(255) NOT NULL,
        category ENUM ('lighting', 'plant', 'furniture', 'accessory') NOT NULL,
        price_stardust INT UNSIGNED NOT NULL DEFAULT 0,
        price_moonlight INT UNSIGNED NOT NULL DEFAULT 0,
        price_warmth INT UNSIGNED NOT NULL DEFAULT 0,
        production_stardust INT UNSIGNED NOT NULL DEFAULT 0,
        production_moonlight INT UNSIGNED NOT NULL DEFAULT 0,
        production_warmth INT UNSIGNED NOT NULL DEFAULT 0,
        is_starter BOOLEAN NOT NULL DEFAULT FALSE,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        sort_order INT UNSIGNED NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_room_decoration_catalog (is_active, sort_order, id),
        CONSTRAINT chk_room_decoration_production CHECK (
            production_stardust <= 100
            AND production_moonlight <= 100
            AND production_warmth <= 100
        ),
        CONSTRAINT chk_room_starter_price CHECK (
            is_starter = FALSE
            OR (
                price_stardust = 0
                AND price_moonlight = 0
                AND price_warmth = 0
            )
        )
    ) ENGINE = InnoDB;

CREATE TABLE
    room_inventory (
        user_id INT UNSIGNED NOT NULL,
        decoration_id INT UNSIGNED NOT NULL,
        acquired_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, decoration_id),
        CONSTRAINT fk_room_inventory_owner FOREIGN KEY (user_id) REFERENCES personal_rooms (user_id) ON DELETE CASCADE,
        CONSTRAINT fk_room_inventory_decoration FOREIGN KEY (decoration_id) REFERENCES room_decorations (id) ON DELETE RESTRICT
    ) ENGINE = InnoDB;

CREATE TABLE
    room_placements (
        user_id INT UNSIGNED NOT NULL,
        decoration_id INT UNSIGNED NOT NULL,
        grid_x TINYINT UNSIGNED NOT NULL,
        grid_y TINYINT UNSIGNED NOT NULL,
        rotation_degrees SMALLINT NOT NULL DEFAULT 0,
        scale_percent SMALLINT UNSIGNED NOT NULL DEFAULT 100,
        placed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, decoration_id),
        UNIQUE KEY uq_room_grid_position (user_id, grid_x, grid_y),
        CONSTRAINT fk_room_placement_inventory FOREIGN KEY (user_id, decoration_id) REFERENCES room_inventory (user_id, decoration_id) ON DELETE CASCADE,
        CONSTRAINT chk_room_grid_x CHECK (grid_x BETWEEN 0 AND 7),
        CONSTRAINT chk_room_grid_y CHECK (grid_y BETWEEN 0 AND 5),
        CONSTRAINT chk_room_rotation CHECK (rotation_degrees BETWEEN -180 AND 180),
        CONSTRAINT chk_room_scale CHECK (scale_percent BETWEEN 50 AND 150)
    ) ENGINE = InnoDB;