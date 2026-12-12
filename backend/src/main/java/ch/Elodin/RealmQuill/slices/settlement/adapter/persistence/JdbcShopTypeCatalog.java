package ch.Elodin.RealmQuill.slices.settlement.adapter.persistence;

import ch.Elodin.RealmQuill.slices.settlement.usecase.ShopTypeCatalog;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.JobPositionDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.ShopTypeDTO;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Plain SQL instead of JPA entities: RealmQuill maps shop_type already (slice shop). Two entities for the same table
 * would collide at the merge; this query works on both sides unchanged.
 */
@Component
public class JdbcShopTypeCatalog implements ShopTypeCatalog {

    private static final String QUERY = """
            SELECT s.shop_type_ID AS type_id, s.name AS type_name, e.shop_employee_ID AS position_id, e.position AS position
            FROM shop_type s
            LEFT JOIN shop_type_position l ON l.shop_type_ID = s.shop_type_ID
            LEFT JOIN shop_employee e ON e.shop_employee_ID = l.shop_employee_ID
            ORDER BY s.name, e.position""";

    private final JdbcTemplate jdbc;

    public JdbcShopTypeCatalog(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public List<ShopTypeDTO> shopTypes() {
        final Map<Long, String> names = new LinkedHashMap<>();
        final Map<Long, List<JobPositionDTO>> positions = new LinkedHashMap<>();
        jdbc.query(QUERY, row -> {
            final long id = row.getLong("type_id");
            names.put(id, row.getString("type_name") == null ? "" : row.getString("type_name"));
            final List<JobPositionDTO> list = positions.computeIfAbsent(id, key -> new ArrayList<>());
            final long positionId = row.getLong("position_id");
            if (!row.wasNull()) {
                list.add(new JobPositionDTO(positionId, row.getString("position")));
            }
        });
        return names.entrySet().stream()
                .map(entry -> new ShopTypeDTO(entry.getKey(), entry.getValue(), List.copyOf(positions.get(entry.getKey()))))
                .sorted(Comparator.comparing(ShopTypeDTO::name, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }
}
