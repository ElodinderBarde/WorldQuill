package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

import java.util.List;

/** Row of the shop type catalog for the admin: the shop type with the ids of the job positions that it hires. */
public record CatalogShopType(long id, String name, List<Long> positionIds) {

    public CatalogShopType {
        positionIds = positionIds == null ? List.of() : List.copyOf(positionIds);
    }
}
