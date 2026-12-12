package ch.Elodin.RealmQuill.slices.settlement.usecase;

import ch.Elodin.RealmQuill.slices.settlement.usecase.model.ShopTypeDTO;

import java.util.List;

/**
 * Port: shop types and the global positions that each type hires (tables shop_type, shop_type_position,
 * shop_employee).
 */
public interface ShopTypeCatalog {

    /** All shop types, sorted by name, each with its positions. */
    List<ShopTypeDTO> shopTypes();
}
