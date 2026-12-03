-- Zones (areas) on a map: a polygon with name, color and opacity. A zone lies on exactly one map, like a marker
-- (location_id, campaign_id or image_id); the use case checks this, because MySQL allows no CHECK on foreign key
-- columns with an ON DELETE action.
-- points: JSON array [{ "x": 0.1, "y": 0.2 }, ...], every value a share of the image (0 ... 1).
-- color: key of the palette of the frontend (for example "red").
CREATE TABLE map_zone (
    id          INT          NOT NULL AUTO_INCREMENT,
    owner_id    BIGINT       NOT NULL,
    location_id INT          NULL,
    campaign_id INT          NULL,
    image_id    BIGINT       NULL,
    name        VARCHAR(60)  NOT NULL,
    color       VARCHAR(20)  NOT NULL,
    opacity     DOUBLE       NOT NULL,
    points      JSON         NOT NULL,
    PRIMARY KEY (id),
    KEY ix_map_zone_location (location_id),
    KEY ix_map_zone_campaign (campaign_id),
    KEY ix_map_zone_image (image_id),
    CONSTRAINT ck_map_zone_opacity CHECK (opacity BETWEEN 0 AND 1),
    CONSTRAINT fk_map_zone_owner FOREIGN KEY (owner_id) REFERENCES app_users (id),
    CONSTRAINT fk_map_zone_location FOREIGN KEY (location_id) REFERENCES location (id) ON DELETE CASCADE,
    CONSTRAINT fk_map_zone_campaign FOREIGN KEY (campaign_id) REFERENCES campaign (campaign_ID) ON DELETE CASCADE,
    CONSTRAINT fk_map_zone_image FOREIGN KEY (image_id) REFERENCES gallery_image (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
