-- Account that may only read (demo account of the landing page). The server refuses every change of such an
-- account (HTTP 403); an admin sets the mark in the admin page.
ALTER TABLE app_users ADD COLUMN read_only BOOLEAN NOT NULL DEFAULT FALSE;
