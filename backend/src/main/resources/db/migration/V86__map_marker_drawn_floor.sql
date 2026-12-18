-- Markers and zones on the drawn floor of a shop interior ("Erdgeschoss (Karte)"): the live interior map of the
-- Map Maker that the shop shows before its uploaded floor images. A fifth map column besides location_id,
-- campaign_id and image_id (V29); exactly one of them names the map (checked by MapScopes). Deleting the map deletes
-- its markers and zones. No JPA relation: the map is another slice.
ALTER TABLE map_marker
    ADD COLUMN drawn_map_id BIGINT NULL,
    ADD CONSTRAINT fk_map_marker_drawn_map FOREIGN KEY (drawn_map_id) REFERENCES drawn_map (id) ON DELETE CASCADE;

ALTER TABLE map_zone
    ADD COLUMN drawn_map_id BIGINT NULL,
    ADD CONSTRAINT fk_map_zone_drawn_map FOREIGN KEY (drawn_map_id) REFERENCES drawn_map (id) ON DELETE CASCADE;
