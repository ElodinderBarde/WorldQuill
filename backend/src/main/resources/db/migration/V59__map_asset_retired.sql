-- A system asset that the manifest no longer lists is retired: the library hides it, maps that use it still
-- show it. Deleting it would break those maps.
ALTER TABLE map_asset ADD COLUMN retired BOOLEAN NOT NULL DEFAULT FALSE;
