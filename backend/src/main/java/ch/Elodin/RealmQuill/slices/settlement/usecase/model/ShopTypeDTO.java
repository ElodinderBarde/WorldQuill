package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

import java.util.List;

/** Shop type of the catalog with the global positions that it hires (junction shop_type_position), sorted by name. */
public record ShopTypeDTO(long id, String name, List<JobPositionDTO> positions) {

    public List<String> positionNames() {
        return positions.stream().map(JobPositionDTO::name).toList();
    }
}
