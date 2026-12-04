-- Daily routine: the NPC can be in a shop (work, church, tavern) or at a marker of the place map (home, church).
-- At most one of shop_id and marker_id; the use case checks this (MySQL forbids CHECK on columns with ON DELETE SET NULL).
-- location_id stays: the place of the shop or marker, or a place without a target; the page filters the targets by it.
ALTER TABLE npc_day_location
    ADD COLUMN shop_id   INT NULL AFTER location_id,
    ADD COLUMN marker_id INT NULL AFTER shop_id,
    ADD KEY ix_npc_day_location_shop (shop_id),
    ADD KEY ix_npc_day_location_marker (marker_id),
    ADD CONSTRAINT fk_npc_day_location_shop FOREIGN KEY (shop_id) REFERENCES shop (shop_ID) ON DELETE SET NULL,
    ADD CONSTRAINT fk_npc_day_location_marker FOREIGN KEY (marker_id) REFERENCES map_marker (id) ON DELETE SET NULL;
