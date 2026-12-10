-- Stamps know the building flag of RealmQuill (shop type of the map markers, e.g. 'taverne').
-- The generation of settlements picks a stamp per shop by this key. Renumber at merge (see MERGE.md).
ALTER TABLE map_asset ADD COLUMN building_flag VARCHAR(40) NULL;
CREATE INDEX ix_map_asset_building_flag ON map_asset (building_flag);
