-- Height level (Etage) of a marker on a Map Maker map with several levels: sewers -1, ground 0, upper floors +1 ...
-- NULL: the marker belongs to no level and stays visible whichever levels the user shows.
ALTER TABLE map_marker
    ADD COLUMN level_no INT NULL;
