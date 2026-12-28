USE afterhours;

START TRANSACTION;

INSERT INTO users (username, password, avatar)
SELECT 'seed_alex', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', NULL
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'seed_alex');

INSERT INTO users (username, password, avatar)
SELECT 'seed_mira', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', NULL
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'seed_mira');

INSERT INTO sessions (token_hash, user_id, expires_at)
SELECT REPEAT('a', 64), id, '2099-12-31 23:59:59'
FROM users
WHERE username = 'seed_alex'
  AND NOT EXISTS (SELECT 1 FROM sessions WHERE token_hash = REPEAT('a', 64));

INSERT INTO sessions (token_hash, user_id, expires_at)
SELECT REPEAT('b', 64), id, '2099-12-31 23:59:59'
FROM users
WHERE username = 'seed_mira'
  AND NOT EXISTS (SELECT 1 FROM sessions WHERE token_hash = REPEAT('b', 64));

COMMIT;
