-- What the user hides on one map (large map, step 210): layers, sub-groups (layer and symbol), single markers and
-- single zones. One row per user and map. The map is named like the map of a marker (V29, V86): exactly one of
-- location_id (place), campaign_id (world map), image_id (floor of a shop interior) and drawn_map_id (drawn floor);
-- MapScopes checks that. Deleting the map deletes the row.
-- hidden_layers: layer keys the user toggled (layer id as text, 'none' = without layer; for a layer with
-- hidden_by_default the toggle shows it). hidden_symbols: sub-group keys "<layer key>|<flag>". hidden_markers,
-- hidden_zones: ids as text. All JSON arrays of strings.
-- The backup leaves the table out (BackupTables.EXCLUDED): a display switch, and its ids would not match after an import.
CREATE TABLE map_view_state (
    id             BIGINT NOT NULL AUTO_INCREMENT,
    owner_id       BIGINT NOT NULL,
    location_id    INT    NULL,
    campaign_id    INT    NULL,
    image_id       BIGINT NULL,
    drawn_map_id   BIGINT NULL,
    hidden_layers  JSON   NOT NULL,
    hidden_symbols JSON   NOT NULL,
    hidden_markers JSON   NOT NULL,
    hidden_zones   JSON   NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_map_view_state_location (owner_id, location_id),
    UNIQUE KEY uq_map_view_state_campaign (owner_id, campaign_id),
    UNIQUE KEY uq_map_view_state_image (owner_id, image_id),
    UNIQUE KEY uq_map_view_state_drawn_map (owner_id, drawn_map_id),
    CONSTRAINT fk_map_view_state_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE,
    CONSTRAINT fk_map_view_state_location FOREIGN KEY (location_id) REFERENCES location (id) ON DELETE CASCADE,
    CONSTRAINT fk_map_view_state_campaign FOREIGN KEY (campaign_id) REFERENCES campaign (campaign_ID) ON DELETE CASCADE,
    CONSTRAINT fk_map_view_state_image FOREIGN KEY (image_id) REFERENCES gallery_image (id) ON DELETE CASCADE,
    CONSTRAINT fk_map_view_state_drawn_map FOREIGN KEY (drawn_map_id) REFERENCES drawn_map (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
