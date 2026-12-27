START TRANSACTION;

INSERT INTO interactive_stories (
    slug,
    title,
    description,
    theme,
    start_node_key,
    initial_state,
    is_published
)
VALUES (
    'the-last-cup',
    'The Last Cup',
    'Return to a familiar cafe and discover different ways to move forward.',
    'heartbreak',
    'opening',
    JSON_ARRAY(0.5, 0.3, 0.2),
    FALSE
)
ON DUPLICATE KEY UPDATE id = id;

SET @story_id = (
    SELECT id
    FROM interactive_stories
    WHERE slug = 'the-last-cup'
);

INSERT INTO interactive_story_nodes (
    story_id,
    node_key,
    title,
    narrative,
    is_ending
)
VALUES
(
    @story_id,
    'opening',
    'The Familiar Table',
    'Rain traces the window beside your table. For a moment, you remember the person who used to sit across from you. Tonight, only one cup of coffee is waiting.',
    FALSE
),
(
    @story_id,
    'notebook',
    'Words Left Behind',
    'You open your notebook. There are things you never managed to say. Your pen rests above an empty page, waiting for the first word.',
    FALSE
),
(
    @story_id,
    'message',
    'Someone Who Listens',
    'You glance at your phone. A friend once told you that you could reach out whenever the nights felt too long. You wonder if tonight is one of those nights.',
    FALSE
),
(
    @story_id,
    'window',
    'The Sound of Rain',
    'You put your phone away and listen to the rain. There is no rush to make sense of everything. You allow the moment to remain quiet.',
    FALSE
),
(
    @story_id,
    'ending-reflection',
    'An Unsent Letter',
    'You finish writing a letter without needing to send it. The past still matters, but you no longer feel obliged to find all the answers tonight.',
    TRUE
),
(
    @story_id,
    'ending-connection',
    'A Familiar Voice',
    'Your friend replies. The conversation is ordinary and comforting. You are reminded that there are other connections worth making space for.',
    TRUE
),
(
    @story_id,
    'ending-rest',
    'A Quiet Tomorrow',
    'You finish your coffee as the rain slowly fades. You leave the cafe without a grand resolution, carrying only the possibility of another tomorrow.',
    TRUE
)
ON DUPLICATE KEY UPDATE id = id;

-- Reflection transition matrix
SET @reflection = JSON_ARRAY(
    JSON_ARRAY(0.8, 0.3, 0.3),
    JSON_ARRAY(0.1, 0.6, 0.1),
    JSON_ARRAY(0.1, 0.1, 0.6)
);

-- Connection transition matrix
SET @connection = JSON_ARRAY(
    JSON_ARRAY(0.6, 0.1, 0.2),
    JSON_ARRAY(0.3, 0.8, 0.3),
    JSON_ARRAY(0.1, 0.1, 0.5)
);

-- Rest transition matrix
SET @rest = JSON_ARRAY(
    JSON_ARRAY(0.6, 0.15, 0.1),
    JSON_ARRAY(0.1, 0.65, 0.1),
    JSON_ARRAY(0.3, 0.2, 0.8)
);

INSERT INTO interactive_story_choices (
    story_id,
    from_node_key,
    to_node_key,
    label,
    transition_matrix,
    sort_order
)
VALUES
(
    @story_id,
    'opening',
    'notebook',
    'Open your notebook',
    @reflection,
    1
),
(
    @story_id,
    'opening',
    'message',
    'Reach out to a friend',
    @connection,
    2
),
(
    @story_id,
    'opening',
    'window',
    'Enjoy a quiet moment',
    @rest,
    3
),
(
    @story_id,
    'notebook',
    'ending-reflection',
    'Finish the unsent letter',
    @reflection,
    1
),
(
    @story_id,
    'notebook',
    'ending-connection',
    'Share your thoughts with a friend',
    @connection,
    2
),
(
    @story_id,
    'message',
    'ending-connection',
    'Send your friend a message',
    @connection,
    1
),
(
    @story_id,
    'message',
    'ending-rest',
    'Take a little more time',
    @rest,
    2
),
(
    @story_id,
    'window',
    'ending-rest',
    'Finish your coffee slowly',
    @rest,
    1
),
(
    @story_id,
    'window',
    'ending-reflection',
    'Write down this moment',
    @reflection,
    2
)
ON DUPLICATE KEY UPDATE id = id;

UPDATE interactive_stories
SET is_published = TRUE
WHERE id = @story_id;

COMMIT;