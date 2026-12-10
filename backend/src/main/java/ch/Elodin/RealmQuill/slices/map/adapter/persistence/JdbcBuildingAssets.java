package ch.Elodin.RealmQuill.slices.map.adapter.persistence;

import ch.Elodin.RealmQuill.slices.map.usecase.BuildingAssets;
import ch.Elodin.RealmQuill.slices.map.usecase.model.BuildingAssetDTO;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;

import java.util.Collection;
import java.util.HashMap;
import java.util.Map;

/** Building flags of stamps (table map_asset of the mapasset slice), plain SQL like the other map adapters. */
public class JdbcBuildingAssets implements BuildingAssets {

    private static final String BUILDINGS = """
            SELECT id, name, building_flag FROM map_asset
            WHERE building_flag IS NOT NULL AND id IN (:ids)""";

    private final NamedParameterJdbcTemplate jdbc;

    public JdbcBuildingAssets(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public Map<Long, BuildingAssetDTO> buildingsAmong(Collection<Long> assetIds) {
        final Map<Long, BuildingAssetDTO> buildings = new HashMap<>();
        if (assetIds.isEmpty()) {
            return buildings;
        }
        jdbc.query(BUILDINGS, Map.of("ids", assetIds), row -> {
            buildings.put(row.getLong("id"), new BuildingAssetDTO(row.getString("name"), row.getString("building_flag")));
        });
        return buildings;
    }
}
