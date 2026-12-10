-- E-mail confirmation and password reset.
-- email_verified: existing accounts count as confirmed (DEFAULT 1); the backend sets 0 for new accounts
--                 while the mail sending is configured.
-- account_token: one-time links of the mails; a redeemed token is deleted. Only the SHA-256 hash of the
--                token is stored, so a copy of the database does not give working links.
ALTER TABLE app_users
    ADD COLUMN email_verified TINYINT(1) NOT NULL DEFAULT 1;

CREATE TABLE account_token (
    id         BIGINT      NOT NULL AUTO_INCREMENT,
    user_id    BIGINT      NOT NULL,
    purpose    VARCHAR(30) NOT NULL,
    token_hash CHAR(64)    NOT NULL,
    created_at DATETIME(6) NOT NULL,
    expires_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_account_token_hash (token_hash),
    KEY idx_account_token_user_purpose (user_id, purpose),
    CONSTRAINT fk_account_token_user FOREIGN KEY (user_id) REFERENCES app_users (id) ON DELETE CASCADE
);
