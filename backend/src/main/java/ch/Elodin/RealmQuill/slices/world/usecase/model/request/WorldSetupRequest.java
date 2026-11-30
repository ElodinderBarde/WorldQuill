package ch.Elodin.RealmQuill.slices.world.usecase.model.request;

import ch.Elodin.RealmQuill.slices.world.usecase.model.response.WorldNodeType;

/**
 * New world from the intro. Only worldName is required.
 * settlement: first settlement (CITY, VILLAGE or SITE), optionally in a new faction. partyName: first party.
 */
public record WorldSetupRequest(String worldName, String description, SettlementSetup settlement, String partyName) {

    public record SettlementSetup(WorldNodeType type, String name, String factionName) {
    }
}
