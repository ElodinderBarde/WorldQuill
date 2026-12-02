-- Active party of a user: the home page and the combat show only its members. At most one active party
-- per owner; PartyInteractor.activate keeps this rule. No active party = all player characters.
ALTER TABLE party
    ADD COLUMN active BOOLEAN NOT NULL DEFAULT FALSE;
