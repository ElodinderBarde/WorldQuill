-- Reputation system (page "Ruf").
-- reputation: standing of the party (player_character_id NULL) or of one player character with a clan
--             (or with a free faction text, as in the old data), value from -100 to +100.
-- reputation_event: every change with reason; changes caused by clan relations point to their cause.
-- reputation_conflict: relation between two clans (ALLY ... ENEMY); a change spreads over these relations.

ALTER TABLE reputation
    ADD COLUMN player_character_id BIGINT NULL,
    ADD CONSTRAINT fk_reputation_player_character FOREIGN KEY (player_character_id)
        REFERENCES player_character (id) ON DELETE CASCADE;

-- The history starts with the current value. A value outside -100..100 is limited; the old value stays in the reason.
CREATE TABLE reputation_event (
    id                BIGINT       NOT NULL AUTO_INCREMENT,
    owner_id          BIGINT       NOT NULL,
    reputation_id     INT          NOT NULL,
    amount_change     INT          NOT NULL,
    amount_after      INT          NOT NULL,
    reason            VARCHAR(255) NULL,
    caused_by_id      BIGINT       NULL,
    created_at        DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    KEY idx_reputation_event_owner (owner_id),
    KEY idx_reputation_event_reputation (reputation_id, created_at),
    CONSTRAINT fk_reputation_event_owner FOREIGN KEY (owner_id) REFERENCES app_users (id),
    CONSTRAINT fk_reputation_event_reputation FOREIGN KEY (reputation_id) REFERENCES reputation (id) ON DELETE CASCADE,
    CONSTRAINT fk_reputation_event_cause FOREIGN KEY (caused_by_id) REFERENCES reputation_event (id) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

INSERT INTO reputation_event (owner_id, reputation_id, amount_change, amount_after, reason, created_at)
SELECT owner_id, id, LEAST(100, GREATEST(-100, COALESCE(amount, 0))), LEAST(100, GREATEST(-100, COALESCE(amount, 0))),
       CASE WHEN COALESCE(amount, 0) BETWEEN -100 AND 100 THEN 'Startwert (Uebernahme)'
            ELSE CONCAT('Startwert (Uebernahme, vorher ', amount, ')') END,
       NOW(6)
FROM reputation;

UPDATE reputation SET amount = LEAST(100, GREATEST(-100, COALESCE(amount, 0)));
ALTER TABLE reputation MODIFY amount INT NOT NULL DEFAULT 0;

-- The old relation was free text; known words give the new relation, the text stays in conflict_type.
ALTER TABLE reputation_conflict ADD COLUMN relation VARCHAR(20) NOT NULL DEFAULT 'NEUTRAL';
UPDATE reputation_conflict
SET relation = CASE
    WHEN LOWER(COALESCE(conflict_type, '')) REGEXP 'krieg|feind|hass|enem|war' THEN 'ENEMY'
    WHEN LOWER(COALESCE(conflict_type, '')) REGEXP 'rival|konkurr|spann|mistrau' THEN 'RIVAL'
    WHEN LOWER(COALESCE(conflict_type, '')) REGEXP 'verb|allian|bund|ally|allied' THEN 'ALLY'
    WHEN LOWER(COALESCE(conflict_type, '')) REGEXP 'freund|friend|handel|trade' THEN 'FRIENDLY'
    ELSE 'NEUTRAL'
END;
