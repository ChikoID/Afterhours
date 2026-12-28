USE afterhours;

START TRANSACTION;

INSERT INTO stories (user_id, title, content, visibility)
SELECT id, 'A Small Night of Honesty',
       'Tonight I am letting myself slow down and name the feelings I usually keep hidden.',
       'public'
FROM users
WHERE username = 'seed_alex'
  AND NOT EXISTS (
      SELECT 1 FROM stories s
      WHERE s.user_id = users.id AND s.title = 'A Small Night of Honesty'
  );

INSERT INTO stories (user_id, title, content, visibility)
SELECT id, 'The Room Is Still Warm',
       'A private note about the ordinary things that help me feel present again.',
       'private'
FROM users
WHERE username = 'seed_mira'
  AND NOT EXISTS (
      SELECT 1 FROM stories s
      WHERE s.user_id = users.id AND s.title = 'The Room Is Still Warm'
  );

INSERT INTO story_emotions (story_id, sadness, anxiety, hope, calmness)
SELECT id, 0.55, 0.25, 0.70, 0.60
FROM stories
WHERE title = 'A Small Night of Honesty'
  AND NOT EXISTS (SELECT 1 FROM story_emotions WHERE story_id = stories.id);

INSERT INTO story_emotions (story_id, sadness, anxiety, hope, calmness)
SELECT id, 0.35, 0.40, 0.50, 0.75
FROM stories
WHERE title = 'The Room Is Still Warm'
  AND NOT EXISTS (SELECT 1 FROM story_emotions WHERE story_id = stories.id);

COMMIT;
