package ch.Elodin.RealmQuill.slices.settlement.framework.stub;

import ch.Elodin.RealmQuill.slices.settlement.entity.PlaceKind;
import ch.Elodin.RealmQuill.slices.settlement.usecase.SettlementPlaceDirectory;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.FactionDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.SettlementPlaceDTO;

import java.util.List;
import java.util.Optional;

/**
 * Standalone only: the sample places of SampleMapPlaceDirectory (same ids) with faction and kind.
 * Merge: replace with an adapter over location (village/city/site, faction_id) and faction.
 */
public class SampleSettlementPlaceDirectory implements SettlementPlaceDirectory {

    private static final List<FactionDTO> FACTIONS = List.of(
            new FactionDTO(1, "Konföderation", 1),
            new FactionDTO(2, "Freie Städte", 1),
            new FactionDTO(3, "Eisenbund", 2));

    private static final List<SettlementPlaceDTO> PLACES = List.of(
            new SettlementPlaceDTO(11, "Kaltenbach", 1L, 1L, PlaceKind.CITY),
            new SettlementPlaceDTO(12, "Silberhafen", 1L, 2L, PlaceKind.CITY),
            new SettlementPlaceDTO(13, "Ruine Dornwacht", 1L, null, PlaceKind.SITE),
            new SettlementPlaceDTO(21, "Eisenfels", 2L, 3L, PlaceKind.CITY),
            new SettlementPlaceDTO(22, "Frosthain", 2L, 3L, PlaceKind.VILLAGE));

    @Override
    public List<SettlementPlaceDTO> places() {
        return PLACES;
    }

    @Override
    public Optional<SettlementPlaceDTO> place(long placeId) {
        return PLACES.stream().filter(place -> place.id() == placeId).findFirst();
    }

    @Override
    public List<FactionDTO> factions() {
        return FACTIONS;
    }
}
