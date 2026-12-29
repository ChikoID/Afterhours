USE afterhours;

START TRANSACTION;

INSERT INTO users (username, password, avatar)
SELECT 'seed_alex', 'scrypt-v1$9424a2e5956ef6fed2275aefa090bf07$e38b9f5cc6065c76db96db5a14918afdadc93323563f7350b41d087b9de763376b18b3903bfdc4f6f7f67b329e8bdecb86aab4c78e2451e1ec6d5746fd77f6f6', NULL
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'seed_alex');

INSERT INTO users (username, password, avatar)
SELECT 'seed_mira', 'scrypt-v1$9424a2e5956ef6fed2275aefa090bf07$e38b9f5cc6065c76db96db5a14918afdadc93323563f7350b41d087b9de763376b18b3903bfdc4f6f7f67b329e8bdecb86aab4c78e2451e1ec6d5746fd77f6f6', NULL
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
