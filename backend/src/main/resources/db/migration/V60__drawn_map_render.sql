-- Map Maker: picture of a live map in full size (JPEG or PNG in the map file storage). The place map of the world
-- slice shows it instead of an uploaded map. Publishing a new state removes the old picture; the editor uploads
-- the new one.
ALTER TABLE drawn_map ADD COLUMN render_key VARCHAR(80) NULL;
CREATE INDEX ix_drawn_map_place ON drawn_map (owner_id, place_id, status);
