package ch.Elodin.RealmQuill.slices.settlement.usecase.model;

import ch.Elodin.RealmQuill.slices.settlement.entity.PlaceKind;

/** A place as the settlement generator sees it: world, ruling faction and kind. */
public record SettlementPlaceDTO(long id, String name, Long worldId, Long factionId, PlaceKind kind) {
}
