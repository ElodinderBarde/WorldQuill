-- Note of a world (campaign): the description from the intro, editable in the World view like every other note.
-- Deleting the note keeps the world without note.
ALTER TABLE campaign
    ADD COLUMN note_id BIGINT NULL,
    ADD UNIQUE KEY uq_campaign_note (note_id),
    ADD CONSTRAINT fk_campaign_note FOREIGN KEY (note_id) REFERENCES worldnotes_note (id) ON DELETE SET NULL;
