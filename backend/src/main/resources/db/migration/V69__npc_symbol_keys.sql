-- NPC symbols get names instead of letters (a = koch ... z = fahne), and there are new symbols (questgeber, reise ...).
-- The same keys as npc/entity/EnumSymbol.java and frontend npc/usecase/npcSymbols.js. A map marker stores the
-- symbol in its flag, a filter group in its JSON list; both get the new key. The keys of the buildings and special
-- symbols do not change.

CREATE TEMPORARY TABLE npc_symbol_key (
    letter     CHAR(1)     NOT NULL,
    symbol_key VARCHAR(40) NOT NULL,
    PRIMARY KEY (letter)
);

INSERT INTO npc_symbol_key (letter, symbol_key) VALUES
    ('a', 'koch'), ('b', 'romanze'), ('c', 'engel'), ('d', 'kuss'), ('e', 'kerze'), ('f', 'anker'),
    ('g', 'information'), ('h', 'geschenkgeber'), ('i', 'geist'), ('j', 'katze'), ('k', 'spion'),
    ('l', 'erleuchtung'), ('m', 'buch'), ('n', 'spielkarte'), ('o', 'drache'), ('p', 'preis'), ('q', 'zirkus'),
    ('r', 'schloss'), ('s', 'grab'), ('t', 'daemon'), ('u', 'biss'), ('v', 'feuer'), ('w', 'sonne'), ('x', 'stern'),
    ('y', 'idee'), ('z', 'fahne');

-- The old column was an ENUM of the letters (baseline dnd_2); a key needs text.
ALTER TABLE npc MODIFY COLUMN symbol VARCHAR(40) NULL;

UPDATE npc n
    JOIN npc_symbol_key k ON BINARY k.letter = BINARY LOWER(n.symbol)
SET n.symbol = k.symbol_key;

UPDATE map_marker m
    JOIN npc_symbol_key k ON BINARY k.letter = BINARY m.flag
SET m.flag = k.symbol_key;

-- A filter group is a set of keys; the order of the list does not matter.
UPDATE map_filter_group g
SET g.flags = (SELECT JSON_ARRAYAGG(COALESCE(k.symbol_key, f.flag))
               FROM JSON_TABLE(g.flags, '$[*]' COLUMNS (flag VARCHAR(40) PATH '$')) f
                        LEFT JOIN npc_symbol_key k ON BINARY k.letter = BINARY f.flag)
WHERE JSON_LENGTH(g.flags) > 0;

DROP TEMPORARY TABLE npc_symbol_key;
