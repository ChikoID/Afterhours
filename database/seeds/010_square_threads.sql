USE afterhours;

START TRANSACTION;

SET @seed_post_id = (SELECT id FROM square_posts WHERE title = 'The kind of quiet I needed');
SET @seed_mira_id = (SELECT id FROM users WHERE username = 'seed_mira');
SET @seed_alex_id = (SELECT id FROM users WHERE username = 'seed_alex');

INSERT INTO square_replies (post_id, user_id, content)
SELECT @seed_post_id, @seed_mira_id, 'I recognize this kind of quiet. Thank you for putting it into words.'
WHERE @seed_post_id IS NOT NULL
  AND @seed_mira_id IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM square_replies
      WHERE post_id = @seed_post_id
        AND user_id = @seed_mira_id
        AND content = 'I recognize this kind of quiet. Thank you for putting it into words.'
  );

INSERT INTO square_post_reports (post_id, reporter_id, reason)
SELECT @seed_post_id, @seed_mira_id, 'other'
WHERE @seed_post_id IS NOT NULL
  AND @seed_mira_id IS NOT NULL
  AND @seed_mira_id <> @seed_alex_id
  AND NOT EXISTS (
      SELECT 1 FROM square_post_reports
      WHERE post_id = @seed_post_id AND reporter_id = @seed_mira_id
  );

SET @seed_reply_id = (
    SELECT id FROM square_replies
    WHERE post_id = @seed_post_id
      AND user_id = @seed_mira_id
    LIMIT 1
);

INSERT INTO square_reply_reports (reply_id, reporter_id, reason)
SELECT @seed_reply_id, @seed_alex_id, 'other'
WHERE @seed_reply_id IS NOT NULL
  AND @seed_alex_id IS NOT NULL
  AND @seed_alex_id <> @seed_mira_id
  AND NOT EXISTS (
      SELECT 1 FROM square_reply_reports
      WHERE reply_id = @seed_reply_id AND reporter_id = @seed_alex_id
  );

COMMIT;
