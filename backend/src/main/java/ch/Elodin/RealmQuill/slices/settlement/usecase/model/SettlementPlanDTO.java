package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

import java.util.List;

public record SettlementPlanDTO(SettlementPlaceDTO place, List<PlannedShopDTO> shops, List<String> forbiddenShopTypes,
                                List<String> specialNotes, List<String> appliedRules, List<String> conflicts) {
}
