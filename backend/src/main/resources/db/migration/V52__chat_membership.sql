-- Membership of a chat participant.
-- left_at: left the room or removed by the DM; the token is invalid and the name is free for a new join.
--          A join with the same name takes the participant back (with its own private messages).
-- removed: removed by the DM; a new join then starts like a new participant (history only from the new join).
-- history_visible: sees the public messages from before joined_at. New participants start without, the DM can
--                  reveal them. Existing participants keep what they saw so far (DEFAULT 1).
-- last_read_message_id: highest message id the participant has seen (unread count of the DM in the navigation).
ALTER TABLE chat_participant
    ADD COLUMN left_at              DATETIME(6) NULL,
    ADD COLUMN removed              TINYINT(1)  NOT NULL DEFAULT 0,
    ADD COLUMN history_visible      TINYINT(1)  NOT NULL DEFAULT 1,
    ADD COLUMN last_read_message_id BIGINT      NOT NULL DEFAULT 0;
