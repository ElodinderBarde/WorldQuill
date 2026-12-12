package ch.Elodin.RealmQuill.slices.map.usecase.model;

import java.util.List;

/** Shop type of RealmQuill with the global positions it hires (first position first). */
public record ShopTypeOption(long id, String name, List<StaffPosition> positions) {
}
