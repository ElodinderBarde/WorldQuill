-- Every campaign (= world) belongs to exactly one user.
-- Campaigns without owner go to the default user (decision of 2026-11-27).

-- The default user normally exists already (created at application start). If not, it is created here
-- with a random value as password. The application hashes it at the next start (plain text migration),
-- so nobody can log in with it until DEFAULT_USER_PASSWORD or a password reset sets a real password.
INSERT INTO app_users (username, email, password, role)
SELECT 'Elodin', 'Elodin@local', UUID(), 'ADMIN'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM app_users WHERE username = 'Elodin');

UPDATE campaign
SET app_user_id = (SELECT id FROM app_users WHERE username = 'Elodin')
WHERE app_user_id IS NULL;

ALTER TABLE campaign MODIFY app_user_id BIGINT NOT NULL;

-- user_id pointed to the archived legacy table `user` (without foreign key).
SET @rq_sql = (SELECT IF(COUNT(*) > 0, 'ALTER TABLE campaign DROP COLUMN user_id', 'DO 0')
               FROM information_schema.COLUMNS
               WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'campaign' AND COLUMN_NAME = 'user_id');
PREPARE rq_statement FROM @rq_sql;
EXECUTE rq_statement;
DEALLOCATE PREPARE rq_statement;
