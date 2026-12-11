-- Battlemap: a fourth kind of place next to city, village and other place (site). Like those it has a location,
-- so shops, NPCs, quests, markers, zones and its own map work the same way.
-- location.parent_location_id: the place that the battlemap belongs to (for example the tavern of a city).
-- Deleting the parent keeps the battlemap: it then stands without parent in its faction.

CREATE TABLE battlemap (
    id       INT          NOT NULL AUTO_INCREMENT,
    owner_id BIGINT       NOT NULL,
    name     VARCHAR(50)  NOT NULL,
    note_id  BIGINT       NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_battlemap_owner_name (owner_id, name),
    UNIQUE KEY uq_battlemap_note (note_id),
    CONSTRAINT fk_battlemap_owner FOREIGN KEY (owner_id) REFERENCES app_users (id),
    CONSTRAINT fk_battlemap_note FOREIGN KEY (note_id) REFERENCES worldnotes_note (id) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

ALTER TABLE location
    ADD COLUMN battlemap_id INT NULL,
    ADD COLUMN parent_location_id INT NULL,
    ADD UNIQUE KEY uq_location_battlemap (battlemap_id),
    ADD KEY ix_location_parent (parent_location_id),
    ADD CONSTRAINT fk_location_battlemap FOREIGN KEY (battlemap_id) REFERENCES battlemap (id),
    ADD CONSTRAINT fk_location_parent FOREIGN KEY (parent_location_id) REFERENCES location (id) ON DELETE SET NULL;
