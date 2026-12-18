package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

import java.util.List;

/** Everything the dropdowns of the rule editor offer, in one answer. */
public record RuleOptionsDTO(List<OptionDTO> worlds, List<OptionDTO> factions, List<OptionDTO> placeKinds,
                             List<OptionDTO> mapTypes, List<ShopTypeDTO> shopTypes, List<PlaceOptionDTO> places) {
}
