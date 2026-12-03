-- One kind of map for all: a marker lies on exactly one map (checked by MapMarkerInteractor; MySQL forbids a CHECK
-- on columns of a foreign key with ON DELETE action):
--  * location_id: map of a place (city, village, other place), as before;
--  * campaign_id: world map of a world (one image per world, gallery subject WORLD_MAP);
--  * image_id:    one floor of the interior of a shop (gallery subject SHOP_INTERIOR, one image per floor).
-- Single maps (place, world) hold the markers by their entity: a new image keeps the markers.
-- linked_location_id: the marker leads to the map of this place (double click), for example a city on the world map.
ALTER TABLE map_marker
    MODIFY location_id INT NULL,
    ADD COLUMN campaign_id INT NULL,
    ADD COLUMN image_id BIGINT NULL,
    ADD COLUMN linked_location_id INT NULL,
    ADD CONSTRAINT fk_map_marker_campaign FOREIGN KEY (campaign_id) REFERENCES campaign (campaign_ID) ON DELETE CASCADE,
    ADD CONSTRAINT fk_map_marker_image FOREIGN KEY (image_id) REFERENCES gallery_image (id) ON DELETE CASCADE,
    ADD CONSTRAINT fk_map_marker_linked_location FOREIGN KEY (linked_location_id) REFERENCES location (id) ON DELETE SET NULL;
