package ch.Elodin.RealmQuill.slices.settlement.usecase;

import ch.Elodin.RealmQuill.slices.settlement.usecase.model.FactionDTO;
import ch.Elodin.RealmQuill.slices.settlement.usecase.model.SettlementPlaceDTO;

import java.util.List;
import java.util.Optional;

/**
 * Port: places with their ruling faction and kind, and the factions of the worlds. Standalone: sample data.
 * In RealmQuill an adapter over location (village/city/site, faction_id) and faction.
 */
public interface SettlementPlaceDirectory {

    List<SettlementPlaceDTO> places();

    Optional<SettlementPlaceDTO> place(long placeId);

    List<FactionDTO> factions();
}
