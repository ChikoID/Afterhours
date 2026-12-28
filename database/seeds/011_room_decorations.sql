START TRANSACTION;

INSERT INTO
    room_decorations (
        slug,
        name,
        description,
        category,
        price_stardust,
        price_moonlight,
        price_warmth,
        production_stardust,
        production_moonlight,
        production_warmth,
        is_starter,
        sort_order
    )
VALUES
    (
        'moon-lamp',
        'Moon Lamp',
        'A gentle golden light for quiet nights.',
        'lighting',
        0,
        0,
        0,
        2,
        1,
        0,
        TRUE,
        1
    ),
    (
        'sage-plant',
        'Sage Plant',
        'A little green companion for your sanctuary.',
        'plant',
        0,
        0,
        0,
        1,
        0,
        2,
        TRUE,
        2
    ),
    (
        'bookshelf',
        'Bookshelf',
        'A quiet collection of stories and memories.',
        'furniture',
        120,
        30,
        20,
        3,
        1,
        0,
        FALSE,
        3
    ),
    (
        'star-garland',
        'Star Garland',
        'Tiny stars that glow above your room.',
        'lighting',
        90,
        60,
        20,
        1,
        3,
        0,
        FALSE,
        4
    ),
    (
        'cozy-cushion',
        'Cozy Cushion',
        'A soft place to rest after a long day.',
        'furniture',
        70,
        20,
        50,
        0,
        1,
        3,
        FALSE,
        5
    ),
    (
        'music-box',
        'Music Box',
        'A decorative keepsake for peaceful evenings.',
        'accessory',
        180,
        90,
        60,
        2,
        2,
        2,
        FALSE,
        6
    ) ON DUPLICATE KEY
UPDATE id = id;

COMMIT;