-- Map Maker: the editor renders the layer pictures of a draft before publishing (drawn_map_render_layer, V61).
-- map_version is the version of the draft document the pictures show. Publishing moves the pictures to the live map
-- only when this version is the published one; pictures of a live map have no version (NULL).
ALTER TABLE drawn_map_render_layer ADD COLUMN map_version BIGINT NULL;
