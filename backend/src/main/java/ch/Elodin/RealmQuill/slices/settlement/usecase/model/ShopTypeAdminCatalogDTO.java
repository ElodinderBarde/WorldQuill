package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

import java.util.List;

/** Shop types and job positions of the admin page, both sorted by name. Every change answers with the new catalog. */
public record ShopTypeAdminCatalogDTO(List<AdminShopTypeDTO> shopTypes, List<JobPositionDTO> positions) {
}
