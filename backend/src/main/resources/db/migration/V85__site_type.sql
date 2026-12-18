-- Type of an other place (site): a small settlement (HAMLET = Weiler: group of houses, tent camp, farmstead,
-- remote house) or a special place (HERMITAGE = Einsiedelei, MINE = Mine, CROSSROADS = Wegkreuzung).
-- NULL: an other place without type (ruin, fortress, dungeon ...). site_kind stays the free text of the kind.
-- The World tree and the place lists show a hamlet in its own group next to cities and villages.
ALTER TABLE site
    ADD COLUMN site_type VARCHAR(20) NULL,
    ADD CONSTRAINT ck_site_type CHECK (site_type IS NULL OR site_type IN ('HAMLET', 'HERMITAGE', 'MINE', 'CROSSROADS'));

-- Notice board jobs can name the new kind of place HAMLET (PlaceKind).
ALTER TABLE notice_job_template DROP CHECK ck_notice_job_template_kind;
ALTER TABLE notice_job_template
    ADD CONSTRAINT ck_notice_job_template_kind CHECK (place_kind IS NULL OR place_kind IN ('CITY', 'VILLAGE', 'HAMLET', 'SITE'));
