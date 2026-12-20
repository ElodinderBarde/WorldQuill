package ch.Elodin.RealmQuill.slices.foundry.usecase.model;

/** What the module reports when it connects. */
/** foundryUrl: address of Foundry as the browser of the GM sees it (for the button "Foundry VTT"). */
public record FoundryClientInfo(String world, String foundryVersion, String moduleVersion, String user, String foundryUrl) {
}
