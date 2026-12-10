package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

import java.util.List;

/** Shop type of the catalog with the job positions that it hires (junction shop_type_job_position). */
public record ShopTypeDTO(long id, String name, List<String> positions) {
}
