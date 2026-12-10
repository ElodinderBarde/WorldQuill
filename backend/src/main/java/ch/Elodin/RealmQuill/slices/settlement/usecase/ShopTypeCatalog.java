package ch.Elodin.RealmQuill.slices.settlement.usecase;

import ch.Elodin.RealmQuill.slices.settlement.usecase.model.ShopTypeDTO;

import java.util.List;

/**
 * Port: shop types and the job positions that each type hires (tables shop_type, job_position,
 * shop_type_job_position). The same SQL works standalone and in RealmQuill.
 */
public interface ShopTypeCatalog {

    /** All shop types, sorted by name, each with its positions. */
    List<ShopTypeDTO> shopTypes();
}
