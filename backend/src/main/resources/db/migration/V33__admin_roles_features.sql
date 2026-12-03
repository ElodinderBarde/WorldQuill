-- Admin tools: third role TESTER, switches for functions (feature flags) and the block of a user
-- for the shared lists (names, looks, talking styles ...). The tables have no owner_id: they apply to all users.

ALTER TABLE app_users
    MODIFY role ENUM ('USER', 'TESTER', 'ADMIN') NOT NULL DEFAULT 'USER',
    ADD COLUMN shared_lists_blocked BOOLEAN NOT NULL DEFAULT FALSE;

-- feature:    key of the function (enum Feature in the code).
-- active:     FALSE switches the function off for everybody.
-- everyone:   TRUE: every user has the function.
-- role_group: this role has the function too. NULL: only admins (they always have every active function).
CREATE TABLE feature_flag (
    feature    VARCHAR(40) NOT NULL,
    active     BOOLEAN     NOT NULL,
    everyone   BOOLEAN     NOT NULL,
    role_group VARCHAR(20) NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (feature),
    CONSTRAINT chk_feature_flag_role CHECK (role_group IS NULL OR role_group IN ('USER', 'TESTER', 'ADMIN'))
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

INSERT INTO feature_flag (feature, active, everyone, role_group, updated_at) VALUES
    ('ITEM_BOARD', TRUE, FALSE, 'TESTER', NOW(6)),
    ('MONSTER_BOARD', TRUE, FALSE, 'TESTER', NOW(6)),
    ('PAGE_LAYOUT_DRAFT', TRUE, FALSE, NULL, NOW(6));
