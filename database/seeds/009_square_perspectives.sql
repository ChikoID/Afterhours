USE afterhours;

START TRANSACTION;

SET @seed_topic_id = (SELECT id FROM square_topics WHERE slug = 'everyday-life');
SET @seed_user_id = (SELECT id FROM users WHERE username = 'seed_alex');

INSERT INTO square_posts (user_id, topic_id, title, content, perspective_vector)
SELECT @seed_user_id, @seed_topic_id,
       'The kind of quiet I needed',
       'A short reflection on taking an ordinary evening slowly.',
       JSON_OBJECT('calm', 0.8, 'hope', 0.6, 'connection', 0.4)
WHERE @seed_user_id IS NOT NULL
  AND @seed_topic_id IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM square_posts
      WHERE title = 'The kind of quiet I needed'
  );

UPDATE square_posts
SET perspective_vector = JSON_OBJECT('calm', 0.8, 'hope', 0.6, 'connection', 0.4)
WHERE title = 'The kind of quiet I needed'
  AND perspective_vector IS NULL;

COMMIT;
