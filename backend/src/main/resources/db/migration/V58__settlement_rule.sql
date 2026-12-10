-- Rules for the settlement generator, e.g. "every confederate city of Aurelia has a Pontisbank".
-- world_id NULL: the rule applies in all worlds of the owner. Conditions and shop requirements are small JSON lists:
-- the UI edits them as one unit, and a query never filters by their content.
-- Merge into RealmQuill: renumber (V54 or later).
CREATE TABLE settlement_rule (
    id                BIGINT        NOT NULL AUTO_INCREMENT,
    owner_id          BIGINT        NOT NULL,
    world_id          BIGINT        NULL,
    name              VARCHAR(80)   NOT NULL,
    active            BOOLEAN       NOT NULL,
    rule_mode         VARCHAR(10)   NOT NULL,
    priority          INT           NOT NULL,
    conditions        JSON          NOT NULL,
    shop_requirements JSON          NOT NULL,
    special_note      VARCHAR(2000) NULL,
    version           BIGINT        NOT NULL DEFAULT 0,
    created_at        TIMESTAMP(6)  NOT NULL,
    updated_at        TIMESTAMP(6)  NOT NULL,
    PRIMARY KEY (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
CREATE INDEX ix_settlement_rule_owner ON settlement_rule (owner_id, world_id);
