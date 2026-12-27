START TRANSACTION;

INSERT INTO
    square_topics (slug, name, description, sort_order)
VALUES
    (
        'campus-life',
        'Campus Life',
        'Talk about college, assignments, pressure, and student life.',
        1
    ),
    (
        'relationships',
        'Relationships',
        'Share different perspectives on friendships and relationships.',
        2
    ),
    (
        'mental-wellbeing',
        'Mental Wellbeing',
        'Discuss everyday feelings and ways to support one another.',
        3
    ),
    (
        'future-and-dreams',
        'Future & Dreams',
        'Explore hopes, uncertainties, goals, and the future.',
        4
    ),
    (
        'everyday-life',
        'Everyday Life',
        'A place for small thoughts and ordinary moments.',
        5
    ) ON DUPLICATE KEY
UPDATE id = id;

COMMIT;