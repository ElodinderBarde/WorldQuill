-- Which note a map marker shows and edits: its own (OWN), the note of the linked shop (SHOP) or of the linked
-- NPC (NPC). With SHOP or NPC, map and World view share one note. The own note of the marker stays untouched.
ALTER TABLE map_marker
    ADD COLUMN note_source VARCHAR(10) NOT NULL DEFAULT 'OWN',
    ADD CONSTRAINT ck_map_marker_note_source CHECK (note_source IN ('OWN', 'SHOP', 'NPC'));
