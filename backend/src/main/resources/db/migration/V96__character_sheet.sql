-- Characters without import and for other rule systems (feedback 2026-12-24).
-- rule_system: free name ("DSA 5", "Vampire V5"); NULL = D&D 5e, the page then shows the D&D values.
-- sheet_fields: free sheet as JSON array [{"section":"Attribute","name":"Mut","value":"14"}, ...]. A value that
-- starts with "=" is a formula over other fields; the browser computes it, the server keeps the text.
ALTER TABLE player_character
    ADD COLUMN rule_system  VARCHAR(60) NULL,
    ADD COLUMN sheet_fields TEXT        NULL;

-- Abilities: description (own text, else the browser looks the name up in the rules), own entries (custom = 1,
-- a new import keeps them) and the link to an entry of the official rules (rule_ref "spell:12", "feature:5", "feat:3").
ALTER TABLE player_character_action
    ADD COLUMN description TEXT        NULL,
    ADD COLUMN custom      TINYINT(1)  NOT NULL DEFAULT 0,
    ADD COLUMN rule_ref    VARCHAR(40) NULL;
