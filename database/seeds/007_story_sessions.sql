USE afterhours;

START TRANSACTION;

SET @seed_story_id = (
    SELECT id FROM interactive_stories WHERE slug = 'the-last-cup'
);
SET @seed_user_id = (
    SELECT id FROM users WHERE username = 'seed_alex'
);

INSERT INTO interactive_story_sessions (
    user_id, story_id, current_node_key, narrative_state, status, run_number, revision, step_count
)
SELECT @seed_user_id, @seed_story_id, 'notebook', JSON_ARRAY(0.45, 0.35, 0.20), 'in_progress', 1, 0, 1
WHERE @seed_user_id IS NOT NULL
  AND @seed_story_id IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM interactive_story_sessions
      WHERE user_id = @seed_user_id AND story_id = @seed_story_id
  );

SET @seed_session_id = (
    SELECT id FROM interactive_story_sessions
    WHERE user_id = @seed_user_id AND story_id = @seed_story_id
);
SET @seed_choice_id = (
    SELECT id FROM interactive_story_choices
    WHERE story_id = @seed_story_id
      AND from_node_key = 'opening'
      AND to_node_key = 'notebook'
);

INSERT INTO interactive_story_steps (
    session_id, run_number, step_number, choice_id, choice_label,
    from_node_key, to_node_key, to_node_title,
    state_before, state_after, transition_matrix, is_ending
)
SELECT @seed_session_id, 1, 1, @seed_choice_id, 'Open your notebook',
       'opening', 'notebook', 'Words Left Behind',
       JSON_ARRAY(0.5, 0.3, 0.2),
       JSON_ARRAY(0.45, 0.35, 0.20),
       JSON_ARRAY(JSON_ARRAY(0.8, 0.3, 0.3), JSON_ARRAY(0.1, 0.6, 0.1), JSON_ARRAY(0.1, 0.1, 0.6)),
       FALSE
WHERE @seed_session_id IS NOT NULL
  AND @seed_choice_id IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM interactive_story_steps
      WHERE session_id = @seed_session_id AND run_number = 1 AND step_number = 1
  );

COMMIT;
