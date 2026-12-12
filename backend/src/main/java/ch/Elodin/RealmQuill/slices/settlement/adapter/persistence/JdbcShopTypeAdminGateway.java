package ch.Elodin.RealmQuill.slices.settlement.adapter.persistence;

import ch.Elodin.RealmQuill.slices.settlement.usecase.ShopTypeAdminGateway;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.CatalogShopType;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.JobPositionDTO;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Plain SQL like JdbcShopTypeCatalog: the JPA entity ShopType belongs to the shop slice, and the counts must see the
 * rows of all users (the JPA entities Shop and SettlementRule are restricted to the current owner).
 */
@Component
public class JdbcShopTypeAdminGateway implements ShopTypeAdminGateway {

    private static final Logger LOG = LoggerFactory.getLogger(JdbcShopTypeAdminGateway.class);
    private static final String SHOP_TYPE_ID_FIELD = "shopTypeId";

    private final JdbcTemplate jdbc;
    private final ObjectMapper json;

    public JdbcShopTypeAdminGateway(JdbcTemplate jdbc, ObjectMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    @Override
    public List<CatalogShopType> shopTypes() {
        final Map<Long, String> names = new LinkedHashMap<>();
        final Map<Long, List<Long>> positions = new HashMap<>();
        jdbc.query("""
                SELECT s.shop_type_ID AS type_id, s.name AS type_name, l.shop_employee_ID AS position_id
                FROM shop_type s
                LEFT JOIN shop_type_position l ON l.shop_type_ID = s.shop_type_ID
                ORDER BY s.shop_type_ID, l.shop_employee_ID""", row -> {
            final long id = row.getLong("type_id");
            names.put(id, row.getString("type_name") == null ? "" : row.getString("type_name"));
            final List<Long> list = positions.computeIfAbsent(id, key -> new ArrayList<>());
            final long positionId = row.getLong("position_id");
            if (!row.wasNull()) {
                list.add(positionId);
            }
        });
        return names.entrySet().stream()
                .map(entry -> new CatalogShopType(entry.getKey(), entry.getValue(), positions.get(entry.getKey())))
                .toList();
    }

    @Override
    public List<JobPositionDTO> jobPositions() {
        return jdbc.query("SELECT shop_employee_ID AS id, position AS name FROM shop_employee WHERE owner_id IS NULL ORDER BY shop_employee_ID",
                (row, index) -> new JobPositionDTO(row.getLong("id"), row.getString("name")));
    }

    @Override
    public long assignmentCount(long positionId) {
        final Long count = jdbc.queryForObject("SELECT COUNT(*) FROM shop_relations WHERE shop_employee_ID = ?", Long.class, positionId);
        return count == null ? 0 : count;
    }

    @Override
    public Map<Long, Integer> shopCountByType() {
        final Map<Long, Integer> counts = new HashMap<>();
        jdbc.query("SELECT shop_type_ID AS type_id, COUNT(*) AS shops FROM shop WHERE shop_type_ID IS NOT NULL GROUP BY shop_type_ID",
                row -> {
                    counts.put(row.getLong("type_id"), row.getInt("shops"));
                });
        return counts;
    }

    /** The requirements are a JSON list per rule (no query filters by their content, see V58); counted here. */
    @Override
    public Map<Long, Integer> ruleCountByType() {
        final Map<Long, Integer> counts = new HashMap<>();
        jdbc.query("SELECT id, shop_requirements FROM settlement_rule", row -> {
            shopTypeIds(row.getLong("id"), row.getString("shop_requirements"))
                    .forEach(typeId -> counts.merge(typeId, 1, Integer::sum));
        });
        return counts;
    }

    @Override
    public void createShopType(String name) {
        jdbc.update("INSERT INTO shop_type (name) VALUES (?)", name);
    }

    @Override
    public void renameShopType(long id, String name) {
        jdbc.update("UPDATE shop_type SET name = ? WHERE shop_type_ID = ?", name, id);
    }

    /** One statement: a shop that gets the type after the check of the use case keeps the type alive. */
    @Override
    @Transactional
    public boolean deleteUnusedShopType(long id) {
        final int deleted = jdbc.update("""
                DELETE FROM shop_type
                WHERE shop_type_ID = ? AND NOT EXISTS (SELECT 1 FROM shop WHERE shop.shop_type_ID = ?)""", id, id);
        // The foreign key of V66 deletes the links as well (ON DELETE CASCADE); explicit for databases without it.
        if (deleted > 0) {
            jdbc.update("DELETE FROM shop_type_position WHERE shop_type_ID = ?", id);
        }
        return deleted > 0;
    }

    @Override
    public void createJobPosition(String name) {
        jdbc.update("INSERT INTO shop_employee (position, owner_id) VALUES (?, NULL)", name);
    }

    @Override
    public void renameJobPosition(long id, String name) {
        jdbc.update("UPDATE shop_employee SET position = ? WHERE shop_employee_ID = ? AND owner_id IS NULL", name, id);
    }

    /** One statement: an NPC that gets the position after the check of the use case keeps the position alive. */
    @Override
    @Transactional
    public boolean deleteUnassignedJobPosition(long id) {
        final int deleted = jdbc.update("""
                DELETE FROM shop_employee
                WHERE shop_employee_ID = ? AND owner_id IS NULL
                  AND NOT EXISTS (SELECT 1 FROM shop_relations r WHERE r.shop_employee_ID = ?)""", id, id);
        // The foreign key of V66 deletes the links as well (ON DELETE CASCADE); explicit for databases without it.
        if (deleted > 0) {
            jdbc.update("DELETE FROM shop_type_position WHERE shop_employee_ID = ?", id);
        }
        return deleted > 0;
    }

    @Override
    public void linkPosition(long shopTypeId, long positionId) {
        jdbc.update("""
                INSERT INTO shop_type_position (shop_type_ID, shop_employee_ID)
                SELECT ?, ? FROM DUAL
                WHERE NOT EXISTS (SELECT 1 FROM shop_type_position WHERE shop_type_ID = ? AND shop_employee_ID = ?)""",
                shopTypeId, positionId, shopTypeId, positionId);
    }

    @Override
    public void unlinkPosition(long shopTypeId, long positionId) {
        jdbc.update("DELETE FROM shop_type_position WHERE shop_type_ID = ? AND shop_employee_ID = ?", shopTypeId, positionId);
    }

    private Set<Long> shopTypeIds(long ruleId, String requirements) {
        final Set<Long> ids = new HashSet<>();
        if (requirements == null) {
            return ids;
        }
        try {
            for (final JsonNode requirement : json.readTree(requirements)) {
                final JsonNode typeId = requirement.get(SHOP_TYPE_ID_FIELD);
                if (typeId != null && typeId.canConvertToLong()) {
                    ids.add(typeId.asLong());
                }
            }
        } catch (JsonProcessingException ex) {
            LOG.warn("Settlement rule {}: shop requirements are no valid JSON: {}", ruleId, ex.getOriginalMessage());
        }
        return ids;
    }
}
