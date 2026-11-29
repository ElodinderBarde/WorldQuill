-- Map markers get building flags (tavern, smithy ...) in addition to the NPC symbols (one letter a ... z).
-- A building flag is a key of lower case letters and underscores, for example 'taverne'. Existing flags stay.
ALTER TABLE map_marker MODIFY flag VARCHAR(40) NULL;
