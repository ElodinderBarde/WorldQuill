package ch.Elodin.RealmQuill.slices.map.adapter.persistence;

import ch.Elodin.RealmQuill.slices.map.usecase.BuildingAssets;
import ch.Elodin.RealmQuill.slices.map.usecase.DwellingAssets;
import ch.Elodin.RealmQuill.slices.map.usecase.model.BuildingAssetDTO;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;

import java.util.Collection;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/** Building flags and dwellings of stamps (table map_asset of the mapasset slice), plain SQL like the other map adapters. */
public class JdbcBuildingAssets implements BuildingAssets, DwellingAssets {

    private static final String BUILDINGS = """
            SELECT id, name, building_flag FROM map_asset
            WHERE building_flag IS NOT NULL AND id IN (:ids)""";

    /**
     * The same dwellings as the settlement generator (frontend generation/assetRoles.js, role HOUSE and its series):
     * the house series of the system library and own small buildings without building flag.
     */
    private static final String DWELLINGS = """
            SELECT id FROM map_asset
            WHERE building_flag IS NULL AND section = 'BUILDING' AND id IN (:ids)
              AND (logical_key LIKE 'system-hd-house-%' OR logical_key LIKE 'system-hd-row-%'
                   OR logical_key LIKE 'system-hd-long-%' OR logical_key LIKE 'system-hd-farm-%'
                   OR logical_key IN ('system-house-small', 'system-house-large', 'system-house-slate')
                   OR (owner_id IS NOT NULL AND size_min_m <= :maxHouseMeters))""";
    /** Own buildings up to this size count as dwellings (MAX_HOUSE_METERS in assetRoles.js). */
    private static final double MAX_HOUSE_METERS = 16;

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

    @Override
    public Set<Long> dwellingsAmong(Collection<Long> assetIds) {
        if (assetIds.isEmpty()) {
            return Set.of();
        }
        return new HashSet<>(jdbc.queryForList(DWELLINGS, Map.of("ids", assetIds, "maxHouseMeters", MAX_HOUSE_METERS), Long.class));
    }
}
