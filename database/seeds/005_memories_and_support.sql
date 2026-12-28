USE afterhours;

START TRANSACTION;

INSERT INTO story_memories (user_id, story_id)
SELECT u.id, s.id
FROM users u
JOIN stories s ON s.title = 'A Small Night of Honesty'
WHERE u.username = 'seed_mira'
  AND NOT EXISTS (
      SELECT 1 FROM story_memories sm
      WHERE sm.user_id = u.id AND sm.story_id = s.id
  );

INSERT INTO story_supports (story_id, sender_id, kind)
SELECT s.id, u.id, 'heard'
FROM stories s
JOIN users u ON u.username = 'seed_mira'
JOIN users owner ON owner.id = s.user_id
WHERE s.title = 'A Small Night of Honesty'
  AND owner.username = 'seed_alex'
  AND NOT EXISTS (
      SELECT 1 FROM story_supports ss
      WHERE ss.story_id = s.id AND ss.sender_id = u.id
  );

COMMIT;
