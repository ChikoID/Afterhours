USE afterhours;

START TRANSACTION;

UPDATE stories
SET published_at = COALESCE(published_at, CURRENT_TIMESTAMP),
    moderation_status = 'visible'
WHERE title = 'A Small Night of Honesty'
  AND visibility = 'public';

COMMIT;
