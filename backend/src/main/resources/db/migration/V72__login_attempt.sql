-- Admin: log of the logins (successful and failed) with time, account name, IP and browser. The login locks a name
-- after several failed attempts for a while (LoginGuard). No owner: only ADMIN reads the log. The rows are deleted
-- after the retention time (LoginGuard.RETENTION). username: account name in lower case, or the entered name when no
-- account exists.
CREATE TABLE login_attempt (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    attempted_at DATETIME(3)  NOT NULL,
    username     VARCHAR(100) NOT NULL,
    user_id      BIGINT       NULL,
    outcome      VARCHAR(32)  NOT NULL,
    ip           VARCHAR(64)  NULL,
    browser      VARCHAR(255) NULL,
    PRIMARY KEY (id),
    KEY ix_login_attempt_name (username, attempted_at),
    KEY ix_login_attempt_ip (ip, attempted_at),
    KEY ix_login_attempt_time (attempted_at)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
