USE afterhours;

START TRANSACTION;

INSERT INTO story_reports (story_id, reporter_id, reason)
SELECT s.id, r.id, 'other'
FROM stories s
JOIN users r ON r.username = 'seed_mira'
JOIN users owner ON owner.id = s.user_id
WHERE s.title = 'A Small Night of Honesty'
  AND owner.username = 'seed_alex'
  AND NOT EXISTS (
      SELECT 1 FROM story_reports sr
      WHERE sr.story_id = s.id AND sr.reporter_id = r.id
  );

COMMIT;
