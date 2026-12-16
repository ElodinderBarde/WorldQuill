-- Start and end condition of a quest: when the quest starts (for example "after the festival") and when it is done.
-- Free text, NULL for older quests. Only new columns: the old backend keeps working during the deploy.
ALTER TABLE quest
    ADD COLUMN start_condition TEXT NULL,
    ADD COLUMN end_condition   TEXT NULL;
