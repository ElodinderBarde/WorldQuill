package ch.Elodin.RealmQuill.slices.map.usecase.model;

import java.util.List;

/** Shop type of RealmQuill with the job positions it hires (first position first). */
public record ShopTypeOption(long id, String name, List<String> positions) {
}
