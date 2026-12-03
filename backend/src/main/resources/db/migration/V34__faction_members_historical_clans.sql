-- Representatives and members of a faction or religion: NPCs, independent of the clans.
-- An NPC is at most once in a faction; it may be in several factions (e.g. a city council and a temple).
-- title: free text such as "Hohepriester" or "Botschafter"; NULL = none.
CREATE TABLE faction_member (
    id          INT         NOT NULL AUTO_INCREMENT,
    owner_id    BIGINT      NOT NULL,
    faction_id  INT         NOT NULL,
    npc_id      INT         NOT NULL,
    member_role VARCHAR(20) NOT NULL,
    title       VARCHAR(60) NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_faction_member (faction_id, npc_id),
    KEY ix_faction_member_npc (npc_id),
    CONSTRAINT fk_faction_member_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE,
    CONSTRAINT fk_faction_member_faction FOREIGN KEY (faction_id) REFERENCES faction (id) ON DELETE CASCADE,
    CONSTRAINT fk_faction_member_npc FOREIGN KEY (npc_id) REFERENCES npc (id) ON DELETE CASCADE,
    CONSTRAINT ck_faction_member_role CHECK (member_role IN ('REPRESENTATIVE', 'MEMBER'))
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- Historical clan: no longer active (extinct, dissolved); it stays in the world for its history.
ALTER TABLE npc_clan
    ADD COLUMN historical BOOLEAN NOT NULL DEFAULT FALSE;
