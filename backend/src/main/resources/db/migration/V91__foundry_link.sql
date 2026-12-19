-- Coupling of a user with a Foundry world (module "RealmQuill Bridge"); only the hash of the module token.
CREATE TABLE foundry_link (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_id   BIGINT       NOT NULL,
    token_hash VARCHAR(64)  NOT NULL,
    world      VARCHAR(120) NULL,
    linked_at  DATETIME(6)  NOT NULL,
    CONSTRAINT uk_foundry_link_owner UNIQUE (owner_id),
    CONSTRAINT uk_foundry_link_token UNIQUE (token_hash),
    CONSTRAINT fk_foundry_link_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE
);
