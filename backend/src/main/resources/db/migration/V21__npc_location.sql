-- Place where an NPC lives or stays (city, village, other place). Independent of the workplace: the workplace is
-- the shop relation (shop plus employee or customer role). Deleting a place keeps the NPC without place.
ALTER TABLE npc
    ADD COLUMN location_id INT NULL,
    ADD KEY ix_npc_location (location_id),
    ADD CONSTRAINT fk_npc_location FOREIGN KEY (location_id) REFERENCES location (id) ON DELETE SET NULL;
