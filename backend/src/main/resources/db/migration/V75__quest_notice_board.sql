-- Notice board of a place: the game master posts quests of the place ("ausgehaengt"); the board shows them as
-- parchments, together with some nonsense jobs of the templates.
ALTER TABLE quest ADD COLUMN posted BOOLEAN NOT NULL DEFAULT FALSE;

-- Nonsense jobs for the notice board (no real quests). place_kind NULL: for every kind of place.
-- A user without own rows sees the templates of the application (resource quest/notice-jobs.json).
CREATE TABLE notice_job_template (
    id         BIGINT        NOT NULL AUTO_INCREMENT,
    owner_id   BIGINT        NOT NULL,
    place_kind VARCHAR(10)   NULL,
    title      VARCHAR(120)  NOT NULL,
    text       VARCHAR(1000) NOT NULL,
    PRIMARY KEY (id),
    KEY ix_notice_job_template_owner (owner_id),
    CONSTRAINT fk_notice_job_template_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE,
    CONSTRAINT ck_notice_job_template_kind CHECK (place_kind IS NULL OR place_kind IN ('CITY', 'VILLAGE', 'SITE'))
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
