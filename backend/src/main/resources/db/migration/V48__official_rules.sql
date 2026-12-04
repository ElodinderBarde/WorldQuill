-- Official rules (German SRD 5.2.1, CC-BY-4.0). The backend writes the content at every start from
-- resources/srd/*.json (OfficialCatalogSync); srd_key is the stable key of an entry, content_hash detects changes.
-- Spells, feats, class features and origins get own tables. Monsters and items of the SRD go into the existing catalogs
-- (source "Offizielle Grundregeln 5.2.1", public). A book entry points with official_ref_id to its SRD twin: a user who
-- may read the book sees the book entry, every other user sees the SRD entry.

CREATE TABLE srd_spell (
    id            INT          NOT NULL AUTO_INCREMENT,
    srd_key       VARCHAR(80)  NOT NULL,
    content_hash  CHAR(64)     NOT NULL,
    name_de       VARCHAR(80)  NOT NULL,
    name_en       VARCHAR(80)  NOT NULL,
    spell_level   TINYINT      NOT NULL,
    school        VARCHAR(20)  NOT NULL,
    classes       VARCHAR(120) NOT NULL,
    header        VARCHAR(200) NOT NULL,
    casting_time  VARCHAR(250) NOT NULL,
    spell_range   VARCHAR(60)  NOT NULL,
    components    VARCHAR(400) NOT NULL,
    duration      VARCHAR(100) NOT NULL,
    concentration BOOLEAN      NOT NULL,
    ritual        BOOLEAN      NOT NULL,
    description   TEXT         NOT NULL,
    page          INT          NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_srd_spell_key (srd_key),
    KEY ix_srd_spell_name_en (name_en),
    CONSTRAINT chk_srd_spell_level CHECK (spell_level BETWEEN 0 AND 9)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE srd_feat (
    id           INT          NOT NULL AUTO_INCREMENT,
    srd_key      VARCHAR(80)  NOT NULL,
    content_hash CHAR(64)     NOT NULL,
    name_de      VARCHAR(80)  NOT NULL,
    name_en      VARCHAR(80)  NOT NULL,
    category     VARCHAR(20)  NOT NULL,
    header       VARCHAR(200) NOT NULL,
    description  TEXT         NOT NULL,
    page         INT          NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_srd_feat_key (srd_key),
    CONSTRAINT chk_srd_feat_category CHECK (category IN ('ORIGIN', 'GENERAL', 'FIGHTING_STYLE', 'EPIC_BOON'))
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- subclass_de NULL = feature of the class itself.
CREATE TABLE srd_class_feature (
    id            INT          NOT NULL AUTO_INCREMENT,
    srd_key       VARCHAR(100) NOT NULL,
    content_hash  CHAR(64)     NOT NULL,
    class_name    VARCHAR(20)  NOT NULL,
    subclass_de   VARCHAR(60)  NULL,
    subclass_en   VARCHAR(60)  NULL,
    class_level   TINYINT      NOT NULL,
    name_de       VARCHAR(80)  NOT NULL,
    name_en       VARCHAR(80)  NOT NULL,
    description   TEXT         NOT NULL,
    page          INT          NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_srd_class_feature_key (srd_key),
    CONSTRAINT chk_srd_class_feature_level CHECK (class_level BETWEEN 1 AND 20)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- Species and backgrounds. facts: the short lines of the entry (ability scores, feat, skills, equipment).
CREATE TABLE srd_origin (
    id           INT          NOT NULL AUTO_INCREMENT,
    srd_key      VARCHAR(80)  NOT NULL,
    content_hash CHAR(64)     NOT NULL,
    kind         VARCHAR(20)  NOT NULL,
    name_de      VARCHAR(80)  NOT NULL,
    name_en      VARCHAR(80)  NOT NULL,
    facts        TEXT         NOT NULL,
    description  TEXT         NOT NULL,
    page         INT          NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_srd_origin_key (srd_key),
    CONSTRAINT chk_srd_origin_kind CHECK (kind IN ('SPECIES', 'BACKGROUND'))
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- Monsters: SRD rows carry srd_key; book rows may point to their SRD twin.
ALTER TABLE monster
    ADD COLUMN srd_key         VARCHAR(80) NULL,
    ADD COLUMN content_hash    CHAR(64)    NULL,
    ADD COLUMN name_en         VARCHAR(80) NULL,
    ADD COLUMN official_ref_id INT         NULL,
    ADD UNIQUE KEY uk_monster_srd_key (srd_key),
    ADD CONSTRAINT fk_monster_official_ref FOREIGN KEY (official_ref_id) REFERENCES monster (id) ON DELETE SET NULL;

-- Stat block of a monster (today only SRD monsters). abilities: JSON {"str": {"score", "mod", "save"}, ...}.
CREATE TABLE monster_stat_block (
    monster_id        INT          NOT NULL,
    creature_type     VARCHAR(120) NOT NULL,
    armor_class       INT          NULL,
    armor_class_text  VARCHAR(60)  NOT NULL,
    hit_points        INT          NULL,
    hit_points_text   VARCHAR(160) NOT NULL,
    initiative        VARCHAR(20)  NOT NULL,
    speed             VARCHAR(120) NOT NULL,
    skills            VARCHAR(200) NOT NULL,
    resistances       VARCHAR(200) NOT NULL,
    vulnerabilities   VARCHAR(200) NOT NULL,
    immunities        VARCHAR(250) NOT NULL,
    gear              VARCHAR(120) NOT NULL,
    senses            VARCHAR(200) NOT NULL,
    languages         VARCHAR(200) NOT NULL,
    challenge_text    VARCHAR(80)  NOT NULL,
    experience        INT          NULL,
    abilities         JSON         NOT NULL,
    summoned          BOOLEAN      NOT NULL,
    PRIMARY KEY (monster_id),
    CONSTRAINT fk_monster_stat_block_monster FOREIGN KEY (monster_id) REFERENCES monster (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- Traits and actions of a stat block, in the order of the book. name '' = introduction of the section.
CREATE TABLE monster_action (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    monster_id  INT          NOT NULL,
    section     VARCHAR(20)  NOT NULL,
    position    INT          NOT NULL,
    name        VARCHAR(120) NOT NULL,
    description TEXT         NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_monster_action_position (monster_id, section, position),
    CONSTRAINT fk_monster_action_monster FOREIGN KEY (monster_id) REFERENCES monster (id) ON DELETE CASCADE,
    CONSTRAINT chk_monster_action_section
        CHECK (section IN ('TRAITS', 'ACTIONS', 'BONUS_ACTIONS', 'REACTIONS', 'LEGENDARY_ACTIONS'))
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- Items: SRD rows carry srd_key; book rows may point to their SRD twin. weight_kg and details (weapon damage,
-- armor class, carrying capacity ...) come from the equipment tables. description grows for long SRD texts.
ALTER TABLE items
    ADD COLUMN srd_key         VARCHAR(80)   NULL,
    ADD COLUMN content_hash    CHAR(64)      NULL,
    ADD COLUMN name_en         VARCHAR(80)   NULL,
    ADD COLUMN official_ref_id INT           NULL,
    ADD COLUMN weight_kg       DECIMAL(9, 2) NULL,
    ADD COLUMN details         VARCHAR(300)  NULL,
    MODIFY COLUMN description  TEXT          NULL,
    ADD UNIQUE KEY uk_items_srd_key (srd_key),
    ADD CONSTRAINT fk_items_official_ref FOREIGN KEY (official_ref_id) REFERENCES items (id) ON DELETE SET NULL;
