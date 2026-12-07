-- What the NPC does at one time of day (DayActivity: WORK, GUEST, ROAMING, HOME); NULL = not set.
ALTER TABLE npc_day_location
    ADD COLUMN activity VARCHAR(10) NULL;
