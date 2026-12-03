-- Position of a node in the relation graph (reputation page), stored per user.
-- Exactly one of clan_id and faction_id is set; the use case checks this, because MySQL does not allow
-- a CHECK constraint on columns with a foreign key action. No row: the graph places the node itself.
-- x, y: SVG coordinates of the graph.
CREATE TABLE relation_graph_position (
    id         INT    NOT NULL AUTO_INCREMENT,
    owner_id   BIGINT NOT NULL,
    clan_id    INT    NULL,
    faction_id INT    NULL,
    x          DOUBLE NOT NULL,
    y          DOUBLE NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_relation_graph_position_clan (owner_id, clan_id),
    UNIQUE KEY uq_relation_graph_position_faction (owner_id, faction_id),
    CONSTRAINT fk_relation_graph_position_owner FOREIGN KEY (owner_id) REFERENCES app_users (id) ON DELETE CASCADE,
    CONSTRAINT fk_relation_graph_position_clan FOREIGN KEY (clan_id) REFERENCES npc_clan (id) ON DELETE CASCADE,
    CONSTRAINT fk_relation_graph_position_faction FOREIGN KEY (faction_id) REFERENCES faction (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;
