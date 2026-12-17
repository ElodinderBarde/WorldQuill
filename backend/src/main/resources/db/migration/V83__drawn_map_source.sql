-- Maps that the generator creates from another map (for example the interiors of the buildings of a town):
-- source_map_id is the town map, source_element_id the building stamp in its document. Own maps keep both NULL.
-- Deleting the town map keeps the interiors as own maps (SET NULL).
ALTER TABLE drawn_map
    ADD COLUMN source_map_id     BIGINT      NULL,
    ADD COLUMN source_element_id VARCHAR(64) NULL,
    ADD CONSTRAINT fk_drawn_map_source FOREIGN KEY (source_map_id) REFERENCES drawn_map (id) ON DELETE SET NULL;
