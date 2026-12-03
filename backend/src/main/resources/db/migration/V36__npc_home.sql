-- Home of an NPC (where it lives), next to location_id (where it stays) and the daily routine (V35).
-- home_marker_id: optional marker on the map of the home (e.g. its house); the marker must be on that map.
ALTER TABLE npc
    ADD COLUMN home_location_id INT NULL,
    ADD COLUMN home_marker_id   INT NULL,
    ADD CONSTRAINT fk_npc_home_location FOREIGN KEY (home_location_id) REFERENCES location (id) ON DELETE SET NULL,
    ADD CONSTRAINT fk_npc_home_marker FOREIGN KEY (home_marker_id) REFERENCES map_marker (id) ON DELETE SET NULL;
